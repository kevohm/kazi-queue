import argon2 from "argon2";
import User from "../model/user.js";

async function signup({ name, email, password }) {
  const normalizedEmail = email.trim().toLowerCase();

  const existingUser = await User.findOne({
    email: normalizedEmail,
  });

  if (existingUser) {
    const error = new Error("An account with this email already exists.");
    error.status = 409;
    throw error;
  }

  const passwordHash = await argon2.hash(password, {
    type: argon2.argon2id,
  });

  try {
    return await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: passwordHash,
    });
  } catch (error) {
    // Handles two simultaneous signups using the same email.
    if (error.code === 11000) {
      const duplicateError = new Error(
        "An account with this email already exists."
      );
      duplicateError.status = 409;
      throw duplicateError;
    }

    throw error;
  }
}

async function login({ email, password }) {
  const user = await User.findOne({
    email: email.trim().toLowerCase(),
  }).select("+password");

  if (!user) {
    return {
      success:false,
       message: "Invalid credentials",
      data: null
    }
  }

  const isValidPassword = await argon2.verify(
    user.password,
    password
  );

  if (!isValidPassword) {
    return {
      success:false,
     message: "Invalid credentials",
      data: null
    }
  }

  return {
    success:false,
      message: "Login successfull",
      data: user
    }
}

export default {
  signup,
  login,
};
