const { sqlRequest } = require('../../db');
module.exports = {
    add: async (parola, email, role) => {
        const result = await sqlRequest()
        .input('parola', parola)
        .input('email', email)
        .input('role', role)
        .query(`insert into Users (parola, email, roleId)
            select @parola as parola, @email as email, id as roleId
            from Roles
            where name like @role 
           
            select * from Users where email like @email 
            `)
        return result.recordset;
    },
    getById : async (id)=>{
      
        const result=await sqlRequest()
        .input('id',id)
        .query('select  Users.id,Users.parola,Users.email,Users.roleId,Roles.name from Users inner join Roles on Roles.id=Users.roleId where Users.id=@id;');
   
    return result.recordset[0];
    },
    search: async (email, parola) => {
        const result = await sqlRequest()
            .input('email', email)
            .input('parola', parola)
            .query('select  Users.id,Users.parola,Users.email,Users.roleId,Roles.name from Users inner join Roles on Roles.id=Users.roleId where parola like @parola and email like @email ;');
        return result.recordset;
    },

    mailExists: async(email) => {
        const result = await sqlRequest()
            .input('email', email)
            .query('select * from Users where email = @email');
        return result.recordset.length > 0;
    }
}