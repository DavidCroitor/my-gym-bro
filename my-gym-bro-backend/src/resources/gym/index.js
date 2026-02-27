
const { sqlRequest } = require('../../db');
const fs = require("fs");
const path = require("path");
const mime = require("mime-types");
async function getGymById(id) {
    const result = await sqlRequest()
        .input('id', id)
        .query(`
            SELECT
                g.id AS id,
                g.name AS name,
                g.website AS website,
                g.logoPath AS image,
                g.userId AS userId,
                a.id AS addressId,
                a.street AS street,
                a.nr AS number
            FROM Gyms g
            LEFT JOIN Addresses a ON g.id = a.gymsId
            WHERE g.id = @id
        `);

    const gymsMap = new Map();

    for (const row of result.recordset) {
        if (!gymsMap.has(row.id)) {
            gymsMap.set(row.id, {
                id: row.id,
                name: row.name,
                website: row.website,
                userId: row.userId,
                image: await getGymImage(row.image),
                addresses: []
            });
        }

        if (row.addressId) {
            gymsMap.get(row.id).addresses.push({
                id: row.addressId,
                street: row.street,
                number: row.number
            });
        }
    }

    const gyms = Array.from(gymsMap.values());
    return gyms.length ? gyms[0] : null;
}
async function deleteReviewImagesByAddressId(addressId) {
    const result = await sqlRequest()
        .input('addressId', addressId)
        .query(`select * from ReviewImages where reviewId in (select id from Reviews where addressId=@addressId);
            `)


    for (const row of result.recordset) {
        try {
            fs.unlinkSync(path.resolve(__dirname, "../../../", row.imagePath));
        } catch (err) {
            console.error("Error deleting image:", err);
        }
    }
}
async function deleteAdress(addressId) {
    await deleteReviewImagesByAddressId(addressId);
    const result = await sqlRequest()
        .input('id', addressId)

        .query(`delete from Addresses
            where id=@id
            `)

}
async function addAdress(address, gymId) {
    const result = await sqlRequest()
        .input('street', address.street)
        .input('nr', address.number)
        .input('gymsId', gymId)
        .query(`insert into Addresses(street,nr,gymsId)
            VALUES (@street,@nr,@gymsId)
            select SCOPE_IDENTITY() as AddrId
            `)
    return result.recordset[0].AddrId
}
async function updateAdress(id, street, number) {
    await deleteReviewImagesByAddressId(id);
    const result = await sqlRequest()
        .input('street', street)
        .input('nr', number)
        .input('id', id)
        .query(`update Addresses set street=@street,nr=@nr
                where id=@id
                delete from Reviews where addressId=@id
            `)

}
async function addPhotos(photos, gymId) {
    for (const photo of photos) {

        const result = await sqlRequest()
            .input('path', photo)
            .input('gymId', gymId)
            .query(`insert into GymPhotos(path,gymId)
            VALUES(@path,@gymId)
            `)
    }
}
async function updateAdresses(addresses, gymId, oldAddresses) {

    for (const address of addresses) {
        if (!address.id) {
            const id = await addAdress(address, gymId);
            address.id = id;

        }
    }
    for (const oldAddr of oldAddresses) {

        const updatedAddress = addresses.find((address) => address.id === oldAddr.id);
        if (!updatedAddress) {
            await deleteAdress(oldAddr.id)
            continue;
        }

        if (JSON.stringify(updatedAddress) != JSON.stringify(oldAddr))
            await updateAdress(updatedAddress.id, updatedAddress.street, updatedAddress.number)

    }

}

async function getGymImage(image) {
    try {
        const imageFile = image || './assets/default_logo.png';
        const imagePath = path.resolve(__dirname, "../../../", imageFile);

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
    add: async (name, website, logoPath, addresses, userId) => {
        const result = await sqlRequest()
            .input('name', name)
            .input('website', website)
            .input('logoPath', logoPath)
            .input('userId', userId)
            .query(`insert into Gyms(website, name, logoPath, userId)
            VALUES (@website, @name, @logoPath, @userId)
            select SCOPE_IDENTITY() as GymId`)

        const gymId = result.recordset[0].GymId;

        for (const address of addresses) {
            const addressResult = await sqlRequest()
                .input('number', address.number)
                .input('street', address.street)
                .input('gymId', gymId)
                .query(`insert into Addresses(street, nr, gymsId)
                    VALUES(@street, @number, @gymId)`)
        }

        return gymId;
    },

    getMine: async (userId) => {
        const result = await sqlRequest()
            .input('userId', userId)
            .query(`SELECT 
                    g.id AS id, 
                    g.name AS name, 
                    g.website AS website, 
                    g.logoPath AS image,
                    g.membership_details as membershipDetails,
                    a.id AS addressId,
                    a.street AS street,
                    a.nr AS number
                FROM Gyms g
                LEFT JOIN Addresses a ON g.id = a.gymsId 
                WHERE g.userId = @userId`

            )
        const photosResult = await sqlRequest()
            .query(`SELECT id, [path], gymId FROM GymPhotos`);


        const gymsMap = new Map();
        for (const row of result.recordset) {
            if (!gymsMap.has(row.id)) {
                gymsMap.set(row.id, {
                    id: row.id,
                    name: row.name,
                    website: row.website,
                    membershipDetails: row.membershipDetails,
                    image: await getGymImage(row.image),
                    addresses: [],
                    photos: []
                });
            }

            if (row.addressId) {
                gymsMap.get(row.id).addresses.push({
                    id: row.addressId,
                    street: row.street,
                    number: row.number
                });
            }
        }

        for (const gym of gymsMap.values()) {
            const gymPhotos = photosResult.recordset.filter(photo => photo.gymId === gym.id);
            gym.photos = await Promise.all(
                gymPhotos.map(async photo => ({
                    id: photo.id,
                    image: await getGymImage(photo.path)
                }))
            );
        }

        return (Array.from(gymsMap.values())).reverse();
    },
    update: async (newInfo) => {
        oldGym = await getGymById(newInfo.id);
        if (newInfo.addresses) {
            const oldAddresses = oldGym ? oldGym.addresses : [];
            await updateAdresses(newInfo.addresses, newInfo.id, oldAddresses)
        }
        if (newInfo.photos)
            await addPhotos(newInfo.photos, newInfo.id);

        
        const pool = await sqlRequest();
        if (newInfo.name || newInfo.website || newInfo.logo || newInfo.membershipDetails) {
            let setClauses = [];
            if (newInfo.name) setClauses.push("name=@name");
            if (newInfo.website) setClauses.push("website=@website");
            if (newInfo.logo) {
                setClauses.push("logoPath=@logo");
            }
            if (newInfo.membershipDetails) setClauses.push("membership_details=@membershipDetails")


            const query = `
                UPDATE gyms
                SET ${setClauses.join(", ")}
                WHERE id=@id;
                `;

            const request = pool.input("id", oldGym.id);
            if (newInfo.name) request.input("name", newInfo.name);
            if (newInfo.website) request.input("website", newInfo.website);
            if (newInfo.logo) request.input("logo", newInfo.logo);
            if (newInfo.membershipDetails) request.input("membershipDetails", newInfo.membershipDetails)

            await request.query(query);

        }

        return newInfo;
    },
    getAll: async () => {
        const result = await sqlRequest().query(`
        SELECT 
            g.id AS id, 
            g.name AS name, 
            g.website AS website, 
            g.logoPath AS image,
            g.membership_details as membershipDetails,
            a.id AS addressId,
            a.street AS street,
            a.nr AS number
        FROM Gyms g
        LEFT JOIN Addresses a ON g.id = a.gymsId
    `);

        const gymsMap = new Map();
        for (const row of result.recordset) {
            if (!gymsMap.has(row.id)) {
                gymsMap.set(row.id, {
                    id: row.id,
                    name: row.name,
                    website: row.website,
                    membershipDetails: row.membershipDetails,
                    image: await getGymImage(row.image),
                    addresses: [],
                    photos: []
                });
            }

            if (row.addressId) {
                gymsMap.get(row.id).addresses.push({
                    id: row.addressId,
                    street: row.street,
                    number: row.number
                });
            }
        }
        const photosResult = await sqlRequest()
            .query(`SELECT id, [path], gymId FROM GymPhotos`);


        for (const gym of gymsMap.values()) {
            const gymPhotos = photosResult.recordset.filter(photo => photo.gymId === gym.id);
            gym.photos = await Promise.all(
                gymPhotos.map(async photo => ({
                    id: photo.id,
                    image: await getGymImage(photo.path)
                }))
            );
        }
        return Array.from(gymsMap.values());
    },
    
    getTopFive: async () => {
        // Query simplificat fara membership_details în GROUP BY
        const result = await sqlRequest().query(`
            SELECT TOP 5
                g.id AS id, 
                g.name AS name, 
                g.website AS website, 
                g.logoPath AS image,
                CAST(g.membership_details AS NVARCHAR(MAX)) as membershipDetails,
                (SELECT COUNT(DISTINCT r.id) 
                FROM Reviews r 
                INNER JOIN Addresses a2 ON r.addressId = a2.id 
                WHERE a2.gymsId = g.id) AS reviewCount
            FROM Gyms g
            ORDER BY reviewCount DESC
        `);

        

        const gymsMap = new Map();
        
        // Proceseaza salile
        for (const row of result.recordset) {
            gymsMap.set(row.id, {
                id: row.id,
                name: row.name,
                website: row.website,
                membershipDetails: row.membershipDetails,
                image: await getGymImage(row.image),
                reviewCount: row.reviewCount,
                addresses: [],
                photos: []
            });
        }


        
        // Returneaza array-ul sortat
        return Array.from(gymsMap.values());
    },


    addPhoto: async (gymId, photoPath, userId) => {

        const result = await sqlRequest()
            .input('gymId', gymId)
            .input('path', photoPath)
            .query(`INSERT INTO GymPhotos(gymId, [path])
                    VALUES (@gymId, @path)
                    SELECT SCOPE_IDENTITY() as PhotoId`);

        return result.recordset[0].PhotoId;
    },

    getGymPhotos: async (gymId) => {
        const result = await sqlRequest()
            .input('gymId', gymId)
            .query(`SELECT id, [path] FROM GymPhotos WHERE gymId = @gymId`);

        const photos = [];
        for (const row of result.recordset) {
            try {
                const imageBase64 = await getGymImage(row.path);
                photos.push({
                    id: row.id,
                    image: imageBase64
                });
            } catch (err) {
                console.error('Error loading gym photo:', err);
            }
        }

        return photos;
    },

    deleteGymPhoto: async (photoId) => {
        const result = await sqlRequest()
            .input('photoId', photoId)
            .query(`DELETE FROM GymPhotos WHERE id = @photoId`);

        return result.rowsAffected[0] > 0;
    },
    getImagePathByGymId: async (gymId) => {
        const result = await sqlRequest()
            .input('id', gymId)
            .query('select logoPath from Gyms where id=@id');
        return result.recordset[0].logoPath;
    },
    getGymById
}


