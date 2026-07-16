"use server";

import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";

export async function signUp(formData: FormData) {
  const supabase = await createClient();

  const email = formData.get("email") as string;
  const password = formData.get("password") as string;
  const name = formData.get("name") as string;

  if (!email || !password || !name) {
    return { error: "All fields are required" };
  }

  if (password.length < 6) {
    return { error: "Password must be at least 6 characters" };
  }

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { name },
    },
  });

  if (error) {
    return { error: error.message };
  }

  // Create user in our database
  if (data.user) {
    try {
      await prisma.user.upsert({
        where: { id: data.user.id },
        update: { email, name },
        create: {
          id: data.user.id,
          email,
          name,
          role: "OWNER", // First user is owner
        },
      });
    } catch (e) {
      console.error("Failed to create user in DB:", e);
    }
  }

  redirect("/prompts");
}

export async function signIn(formData: FormData) {
  const supabase = await createClient();

  const email = formData.get("email") as string;
  const password = formData.get("password") as string;

  if (!email || !password) {
    return { error: "Email and password are required" };
  }

  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    return { error: error.message };
  }

  // Ensure user exists in our database
  if (data.user) {
    try {
      await prisma.user.upsert({
        where: { id: data.user.id },
        update: { email },
        create: {
          id: data.user.id,
          email,
          name: data.user.user_metadata?.name || email.split("@")[0],
          role: "MEMBER",
        },
      });
    } catch (e) {
      console.error("Failed to sync user to DB:", e);
    }
  }

  redirect("/prompts");
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}

export async function getUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user;
}

export async function getDbUser() {
  const user = await getUser();
  if (!user) return null;

  return prisma.user.findUnique({
    where: { id: user.id },
  });
}
