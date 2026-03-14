import yup from "yup";

export const userSchema = yup.object({
  username: yup
    .string()
    .trim()
    .min(3, "Username must be at least 3 Characters")
    .required(),
  email: yup.string().email("Email is not valid").required(),
  password: yup
    .string()
    .min(4, "Password must be at least 4 Characters")
    .required(),
});
export const validator = (schema)=>async(req, res, next)=>{
    try {
        await schema.validate(req.body);
        next();
    } catch (err) {
        return res.status(400).json({
            errors : err.errors
        })
    }
}