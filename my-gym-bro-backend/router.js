const Router = require('koa-router');
const router = new Router();
const exampleAPI = require('./src/resources/example');
const userAPI = require('./src/resources/user');
const gymAPI = require('./src/resources/gym')
const reviewAPI = require('./src/resources/review')
const jwt = require('./jwt/helpFunctions');
const config = require('./config.json')
const fs = require('fs');

const gym = require('./src/resources/gym');
const path = require('node:path');
const USER_ROLES = {
    GYM_OWNER: 'sala',
    GYM_USER: 'user',
    ADMIN: 'admin'
}

function createImage(content, filePath) {
    const dataContent = content.split(',');
    const photoContent = dataContent[1];
    fs.writeFileSync(filePath, Buffer.from(photoContent, 'base64'));
}
function getExtensionFromBase64(base64String) {
    const match = base64String.match(/^data:(image\/[a-zA-Z]+);base64,/);
    if (!match) return "";

    const mimeType = match[1];
    return mimeType.split("/")[1];
}

function isEmailValid(email) {
    const regex = /^[\w-\.]+@([\w-]+\.)+[\w-]{2,4}$/
    return regex.test(email);
}
function isPasswordValid(password) {
    let hasNumberRegex = /\d/;
    if (password.length > 8 && hasNumberRegex.test(password))
        return true;
    return false;
}

function isRoleValid(role) {
    const roles = ['user', 'admin', 'sala'];
    return roles.includes(role)
}

async function verifyLogin(ctx, next) {
    const error = {status: 401, message: { error: 'User not found' }};
    const token = ctx.get('Authorization')
   
    if (!token) throw error;
    const { userId } = jwt.decodeToken(token)
    if (!userId) throw error;
    const user = await userAPI.getById(userId)
    if (!user) throw error;
    ctx.user = user;
    await next();
}

router.post('/user/login', async (ctx, next) => {
    const data = ctx.request.body
    const userSearchResponse = await userAPI.search(data.email, data.password);
    const newUser = userSearchResponse[0];
    if (userSearchResponse.length == 0) {
        throw {status: 401, message: {error: 'User not found'}};
    }
    const token = jwt.createToken(newUser.id);
    ctx.set("Access-Control-Expose-Headers", "Authorization");
    ctx.set("Authorization", token);
    ctx.response.body = {
        token,
        user: {
            id: newUser.id,
            email: newUser.email,
            role: {
                id: newUser.roleId,
                display: newUser.name
            }
        }
    };
    ctx.response.status = 200;

})

router.post('/user/register', async (ctx, next) => {

    const data = ctx.request.body
    if (!isEmailValid(data.email)) {
        throw {status: 400, message: { error: 'Invalid email!' }};
    }
    if (!isPasswordValid(data.password)) {
        throw {status: 400, message: { error: 'Invalid password!' }};
    }
    if (!isRoleValid(data.role)) {
        throw {status: 400, message: { error: 'Invalid role!' }};
    }

    if (await userAPI.mailExists(data.email)) {
        throw {status: 400, message: { error: 'Email already exists!' }};
    }


    const userAddResponse = await userAPI.add(data.password, data.email, data.role);
    if (userAddResponse.length == 0) {
        throw {status: 400, message: { error: 'Email already exists' }};
    }

    const newUser = userAddResponse[0];
    ctx.response.status = 200;
    ctx.response.body = {
        id: newUser.id, resourceType: 'User', email: data.email, role: {
            id: newUser.roleId,
            display: data.role
        }
    };
})

router.post('/gym', verifyLogin, async (ctx, next) => {
    const { name, website, logo, addresses } = ctx.request.body

    const user = ctx.user;
    const userId = user.id;

    const role = user.name;
    if (role != 'sala') {
        throw {status: 403, message: { error: 'User is not of role Gym' }}
    }

    const { content, fileExtension } = logo;

    const logoPath = `${config.logoDirectoryPath}/${name}_logo.${fileExtension}`

    if (!(name.length > 0 && website.length > 0 && fileExtension.length > 0 && content.length > 0 && addresses.length > 0)) {
        throw {status: 400, message: { error: 'All fields required' }}
    }

    try {
        createImage(content, logoPath);

        const gymId = await gymAPI.add(name, website, logoPath, addresses, userId);

        ctx.response.status = 201;
        ctx.response.body = {
            ...ctx.request.body,
            id: gymId
        }
    }
    catch (err) {
        throw {status: 400, message: { error: 'Invalid field types' }}
    }
})

router.get('/gym/mine', verifyLogin, async (ctx, next) => {
    const user = ctx.user;
    const userRole = user.name;
    const userId = user.id;
    if (userRole != USER_ROLES.GYM_OWNER) {
        throw {status: 403, message: { error: 'User is not of role Gym' }}
    }
    try {
        const gymsResult = await gymAPI.getMine(userId);
        ctx.response.status = 200;
        ctx.response.body = {
            gyms: gymsResult,
            count: gymsResult.length
        }
    }
    catch (err) {
        throw {status: 500, message: { error: 'Internal server error' }};
    }
})


async function validateGymOwnership(gymId, userId) {
    const gym = await userAPI.getById(gymId);
    if (!gym || gym.userId !== userId) {
        return false;
    }
    return true;
}



router.patch("/gym/:id", verifyLogin, async (ctx) => {
    try {
        const user = ctx.user;
        const userId = user.id;

        if (user.name !== USER_ROLES.GYM_OWNER) {
            throw {status: 403, message: { error: 'User is not of role Gym Owner'}};
        }

        const oldGym = await gymAPI.getGymById(ctx.params.id);
        if (!oldGym || oldGym.userId !== userId) {
            throw {status: 403, message: { error: 'User is not the owner of the gym' }};
        }

        // Handle logo
        if (ctx.request.body.logo) {
            const logo = ctx.request.body.logo;
            const logoPath = `${config.logoDirectoryPath}/changed_gym_${ctx.params.id}_logo.${getExtensionFromBase64(logo)}`;
            const oldLogoPath = await gymAPI.getImagePathByGymId(ctx.params.id);

            if (oldLogoPath) {
                const absoluteOldLogoPath = path.resolve(__dirname, oldLogoPath.startsWith("logos")
                    ? `../../../${oldLogoPath}` 
                    : oldLogoPath
                );

                if (fs.existsSync(absoluteOldLogoPath)) {
                    fs.unlinkSync(absoluteOldLogoPath);
                }
            }


            createImage(logo, logoPath);
            ctx.request.body.logo = logoPath;
        }

        // Handle photos
        if (ctx.request.body.photos) {
            const savedPhotoPaths = [];
            for (let photo of ctx.request.body.photos) {
                const timestamp = Date.now();
                const randomString = Math.random().toString(36).substring(7);
                const photoFileName = `gym${ctx.params.id}_${timestamp}_${randomString}.${getExtensionFromBase64(photo)}`;
                const photoPath = `${config.gymPhotosDirectoryPath}/${photoFileName}`;
                createImage(photo, photoPath);
                savedPhotoPaths.push(`gym-photos/${photoFileName}`);
            }
            ctx.request.body.photos = savedPhotoPaths;
        }
        ctx.request.body.id = parseInt(ctx.params.id);
        const updatedGym = await gymAPI.update(ctx.request.body);
        ctx.status = 200;
        ctx.body = updatedGym;

    } catch (err) {
        throw {status: 500, message: { error: 'Internal server error!' }};
    }
});





router.get('/Example', async (ctx, next) => {
    ctx.response.body = await exampleAPI.get();
    ctx.response.status = 200;
})

router.get('/Example/:id', async (ctx, next) => {
    ctx.response.body = await exampleAPI.getById(ctx.params.id);
    ctx.response.status = 200;
})

router.get('/gym', async (ctx, next) => {
    const gyms = await gymAPI.getAll();
    ctx.response.status = 200;
    ctx.response.body = gyms;
});

router.post('/review', verifyLogin, async (ctx, next) => {
    const { description, rating, images, addressId } = ctx.request.body;

    if (!description || !rating || !addressId) {
        throw { status: 400, message: { error: 'All fields required' }};
    }

    if (rating < 1 || rating > 5) {
        throw { status: 400, message: { error: 'Rating must be between 1 and 5' }};
    }

    const user = ctx.user;
    const userId = ctx.user.id;
    const role = user.name;
    if (role !=  USER_ROLES.GYM_USER ) {
        throw { status: 403, message: { error: 'User is not of role User' }}
    }

    const now = new Date();
    const createdAtTimestamp = now.getTime();
    const createdAtString = now.toISOString();

    try {
        const reviewId = await reviewAPI.add(description, rating, createdAtString, userId, addressId);

        for (const index in images) {
            const { content, fileExtension } = images[index];
            const imagePath = `${config.reviewImgDirectoryPath}/${userId}_${createdAtTimestamp}_${index}.${fileExtension}`;

            await createImage(content, imagePath);
            await reviewAPI.addImage(reviewId, imagePath);
        }

        ctx.response.status = 201;
        ctx.response.body = {
            ...ctx.request.body,
            id: reviewId
        }
    } catch (err) {
        throw {status: 400, message: { error: 'Invalid field types' }}
    }
})


router.get('/review', async(ctx, next) => {
    const reviewResult = await reviewAPI.get(ctx.query)
    ctx.response.body = reviewResult

    ctx.response.status = 200
})


router.get('/gym/top-five', async (ctx, next) => {
    try {
        const topGyms = await gymAPI.getTopFive();
        ctx.response.status = 200;
        ctx.response.body = {
            gyms: topGyms,
            count: topGyms.length
        };
    } catch (err) {
        console.error('Error fetching top five gyms:', err);
        throw { status: 500, message: { error: 'Internal server error' }};
    }
});

module.exports = router;
