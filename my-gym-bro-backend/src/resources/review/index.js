const { sqlRequest } = require('../../db');
const fs = require("fs");
const path = require("path");
const mime = require("mime-types");
const sql = require('mssql')
async function getImage(image) {
    try {
        const imagePath = path.resolve(__dirname, "../../../", image);

        const fileData = await fs.promises.readFile(imagePath);

        // Detect mime type from extension
        const mimeType = mime.lookup(imagePath) || "application/octet-stream";

        // Return base64 with data URI (useful for <img src="...">)
        return `data:${mimeType};base64,${fileData.toString("base64")}`;
    } catch (err) {
        console.error("Error reading image:", err);
        throw err;
    }
}

module.exports = {
    add: async(description, rating, createdAt, userId, addressId) => {
        const result = await sqlRequest()
            .input('description', description)
            .input('rating', rating)
            .input('createdAt', createdAt)
            .input('userId', userId)
            .input('addressId', addressId)
            .query(`insert into Reviews(description, rating, createdAt, userId, addressId)
                VALUES(@description, @rating, @createdAt, @userId, @addressId)
                
                select SCOPE_IDENTITY() as ReviewId
                `);
        
        const gymId = result.recordset[0].ReviewId;
        
        return gymId;
    },

    addImage: async (reviewId, imagePath) => {
        await sqlRequest()
            .input('reviewId', reviewId)
            .input('imagePath', imagePath)
            .query(`
                    INSERT INTO ReviewImages(reviewId, imagePath)
                    VALUES(@reviewId, @imagePath);
                `)
    },

    get: async(searchParameters) => {
        let {addressId, page, count} = searchParameters
        if(page == undefined) page = 1
        if(count == undefined) count = 5
        const result = await sqlRequest()
        .input('addressId', sql.Int,  addressId)
        .input('page',sql.Int, page)
        .input('count',sql.Int, count)
        .query(`SELECT COUNT(DISTINCT R.id) AS TotalCount
                FROM Reviews R
                WHERE R.addressId = ISNULL(@addressId, R.addressId);
            
                SELECT R.*, STRING_AGG(RI.imagePath, '@@') images, U.email
                FROM Reviews R
                LEFT JOIN ReviewImages RI on R.id = RI.reviewId
                LEFT JOIN Users U on R.userId = U.id
                WHERE R.addressId = ISNULL(@addressId, R.addressId) 
                GROUP BY R.id, R.addressId, R.createdAt, R.description, R.rating, R.userId, U.email
                ORDER BY R.createdAt DESC
                OFFSET @count*(@page-1) ROWS
                FETCH NEXT @count ROWS ONLY
                `)
            
        const reviewMap = new Map()
        const totalCount = result.recordsets[0][0]?.TotalCount ?? 0;
        const rows = result.recordsets[1] ?? [];
        for(const row of rows){
            if(!reviewMap.has(row.id)){
                const images=[]
                if(row.images){
                    const imagePaths = row.images.split('@@')
                for(const path of imagePaths)
                    {
                        images.push(await getImage(path))
                    }
                }
                reviewMap.set(row.id, {
                    id: row.id,
                    description: row.description,
                    rating: row.rating,
                    createdAt: row.createdAt,
                    addressId: row.addressId,
                    images: images,
                    userEmail: row.email
                })
            }
        }
        return {reviews: Array.from(reviewMap.values()), count: totalCount }
    }
}