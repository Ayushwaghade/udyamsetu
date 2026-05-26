import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, shgRequestsTable, shgGroupsTable, usersTable, productsTable } from "@workspace/db";
import {
  ListShgRequestsResponse,
  GetShgGroupResponse,
  RejectShgRequestResponse,
} from "@workspace/api-zod";
import { tokenStore } from "./users";
import { createHash } from "crypto";

const router: IRouter = Router();

function hashPassword(password: string): string {
  const salt = "udyamsetu_salt_2024";
  return createHash("sha256").update(password + salt).digest("hex");
}

async function isAdmin(req: any): Promise<boolean> {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) return false;
  const token = authHeader.slice(7);
  const userId = tokenStore.get(token);
  if (!userId) return false;
  
  const [user] = await db
    .select()
    .from(usersTable)
    .where(eq(usersTable.id, userId));
    
  return user?.role === "admin";
}

router.get("/admin/shg-requests", async (req, res): Promise<void> => {
  if (!(await isAdmin(req))) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const requests = await db.select().from(shgRequestsTable).where(eq(shgRequestsTable.status, "pending"));
  res.json(ListShgRequestsResponse.parse(requests.map(r => ({
    ...r,
    createdAt: r.createdAt.toISOString(),
  }))));
});

router.post("/admin/shg-requests/:id/approve", async (req, res): Promise<void> => {
  try {
    if (!(await isAdmin(req))) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }

    const id = parseInt(req.params.id as string, 10);
    if (isNaN(id)) {
      res.status(400).json({ error: "Invalid ID" });
      return;
    }

    const [request] = await db.select().from(shgRequestsTable).where(eq(shgRequestsTable.id, id));
    if (!request) {
      res.status(404).json({ error: "Request not found" });
      return;
    }
    if (request.status !== "pending") {
      res.status(400).json({ error: "Request is not pending" });
      return;
    }

    // Create SHG Group
    const [shgGroup] = await db.insert(shgGroupsTable).values({
      name: request.name,
      village: request.village,
      taluka: request.taluka,
      district: request.district,
      state: request.state,
      description: request.description,
      memberCount: Array.isArray(request.members) ? request.members.length : 0,
      productsCount: 0,
    }).returning();

    // Create Members
    if (Array.isArray(request.members)) {
      const password = `${request.name.replace(/\s+/g, '')}@123`;
      const hashedPassword = hashPassword(password);
      
      for (const member of request.members) {
        await db.insert(usersTable).values({
          fullName: member.fullName,
          email: member.email,
          mobile: member.mobile || `999${Math.floor(Math.random() * 10000000).toString().padStart(7, '0')}`, // Dummy mobile if not provided
          passwordHash: hashedPassword,
          role: "shg_member",
          shgId: shgGroup.id,
          gender: member.gender,
          village: request.village,
          district: request.district,
        });
      }
    }

    // Update request status
    await db.update(shgRequestsTable).set({ status: "approved" }).where(eq(shgRequestsTable.id, id));

    res.json(GetShgGroupResponse.parse({
      ...shgGroup,
      createdAt: shgGroup.createdAt.toISOString()
    }));
  } catch (error: any) {
    console.error("Error approving SHG request:", error);
    if (error.code === '23505') {
      res.status(400).json({ error: "One of the provided emails or mobiles is already registered." });
      return;
    }
    res.status(500).json({ error: "Internal Server Error", details: error.message });
  }
});

router.get("/admin/users", async (req, res): Promise<void> => {
  if (!(await isAdmin(req))) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  const users = await db.select().from(usersTable);
  // Just return the DB objects directly, omitting passwords
  res.json(users.map(u => ({
    id: u.id,
    fullName: u.fullName,
    email: u.email,
    mobile: u.mobile,
    role: u.role,
    shgId: u.shgId,
    gender: u.gender,
    village: u.village,
    district: u.district
  })));
});

router.post("/admin/shg-requests/:id/reject", async (req, res): Promise<void> => {
  if (!(await isAdmin(req))) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const id = parseInt(req.params.id as string, 10);
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid ID" });
    return;
  }

  const [request] = await db
    .update(shgRequestsTable)
    .set({ status: "rejected" })
    .where(eq(shgRequestsTable.id, id))
    .returning();

  if (!request) {
    res.status(404).json({ error: "Request not found" });
    return;
  }

  res.json(RejectShgRequestResponse.parse({
    ...request,
    createdAt: request.createdAt.toISOString()
  }));
});

router.put("/admin/users/:id", async (req, res): Promise<void> => {
  if (!(await isAdmin(req))) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  const id = parseInt(req.params.id as string, 10);
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid ID" });
    return;
  }
  const { role, fullName, mobile } = req.body;
  const [updated] = await db.update(usersTable)
    .set({ role, fullName, mobile })
    .where(eq(usersTable.id, id))
    .returning();
  
  if (!updated) {
    res.status(404).json({ error: "User not found" });
    return;
  }
  res.json(updated);
});

router.delete("/admin/users/:id", async (req, res): Promise<void> => {
  if (!(await isAdmin(req))) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  const id = parseInt(req.params.id as string, 10);
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid ID" });
    return;
  }
  await db.delete(usersTable).where(eq(usersTable.id, id));
  res.json({ success: true });
});

router.put("/admin/shg/:id", async (req, res): Promise<void> => {
  if (!(await isAdmin(req))) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  const id = parseInt(req.params.id as string, 10);
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid ID" });
    return;
  }
  const { name, village, district } = req.body;
  const [updated] = await db.update(shgGroupsTable)
    .set({ name, village, district })
    .where(eq(shgGroupsTable.id, id))
    .returning();
  
  if (!updated) {
    res.status(404).json({ error: "SHG not found" });
    return;
  }
  res.json(updated);
});

router.delete("/admin/shg/:id", async (req, res): Promise<void> => {
  if (!(await isAdmin(req))) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  const id = parseInt(req.params.id as string, 10);
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid ID" });
    return;
  }
  // Delete all products associated with this SHG
  await db.delete(productsTable).where(eq(productsTable.shgId, id));
  // Delete all users associated with this SHG
  await db.delete(usersTable).where(eq(usersTable.shgId, id));
  // Delete the SHG
  await db.delete(shgGroupsTable).where(eq(shgGroupsTable.id, id));
  
  res.json({ success: true });
});

export default router;
