import { z } from 'zod'

const signupSchema = z
    .object({
        name: z.string().trim().min(1, 'Name is required').max(100),
        email: z
            .email('Enter a valid email address')
            .min(1, 'Email is required'),
        password: z
            .string()
            .min(8, 'Password must contain at least 8 characters'),
        confirmPassword: z.string().min(1, 'Please confirm your password'),
    })
    .refine((data) => data.password === data.confirmPassword, {
        message: 'Passwords do not match',
        path: ['confirmPassword'],
    })

const loginSchema = z.object({
    email: z.email('Enter a valid email address').min(1, 'Email is required'),
    password: z.string().min(1, 'Password is required'),
})

export { signupSchema, loginSchema }
