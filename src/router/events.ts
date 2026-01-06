import { Hono } from "hono";
import { prisma } from "../utils/prisma.js";
import { zValidator } from "@hono/zod-validator";
import {
	createEventValidation,
	updateEventValidation,
} from "../validation/event-validation.js";

export const eventsRoute = new Hono()
	// GET /events - Tampilkan semua event
	// Kenapa: Format respons yang konsisten membantu developer frontend tahu apa yang diharapkan
	// Kita menggunakan { data: ... } agar semua endpoint kita mengembalikan data dengan struktur yang sama
	.get("/", async (c) => {
		try {
			const events = await prisma.event.findMany({
				include: {
					participants: true,
				},
			});
			// Kenapa: Selalu bungkus data dalam field "data" untuk konsistensi
			// Dengan cara ini frontend selalu tahu di mana mencari data aslinya
			return c.json({ data: events });
		} catch (error) {
			console.error("Failed to list events", error);
			// Kenapa: Status code inline (c.json(data, status)) lebih bersih daripada pemanggilan c.status() terpisah
			// Pola ini lebih ringkas, atomik, dan mengajarkan kebiasaan yang lebih baik
			// Status codes: 200=OK, 201=Created, 400=Bad Request, 404=Not Found, 500=Server Error
			return c.json({ message: "Failed to retrieve events" }, 500);
		}
	})
	.get("/:id", async (c) => {
		const id = c.req.param("id");

		try {
			// Kenapa: Gunakan findFirst bukan findUnique untuk konsistensi
			// Keduanya berfungsi, tapi findFirst lebih fleksibel jika kita menambahkan kondisi lebih banyak nanti
			const event = await prisma.event.findFirst({
				where: {
					id: id,
				},
				include: {
					participants: true,
				},
			});

			return c.json({ data: event });
		} catch (error) {
			console.error(`Failed to get event with id=${id}`, error);
			return c.json({ message: "Failed to retrieve event" }, 500);
		}
	})
	.post("/", zValidator("json", createEventValidation), async (c) => {
		const body = c.req.valid("json");

		try {
			const newEvent = await prisma.event.create({
				data: {
					name: body.name,
					description: body.description,
					dateTime: body.dateTime,
					location: body.location,
				},
			});

			// Kenapa: Sertakan pesan sukses untuk permintaan POST
			// Ini mengkonfirmasi kepada pengguna bahwa pembuatannya berhasil
			return c.json({ data: newEvent, message: "Event created successfully" });
		} catch (error) {
			console.error("Failed to create event", error);
			return c.json({ message: "Failed to create event" }, 500);
		}
	})
	.patch("/:id", zValidator("json", updateEventValidation), async (c) => {
		const id = c.req.param("id");

		try {
			const body = c.req.valid("json");

			// Kenapa: Gunakan valid() bukan json() ketika validasi diterapkan
			// valid() memberi kita data yang divalidasi dengan aman secara tipe
			const updatedEvent = await prisma.event.update({
				where: {
					id: id,
				},
				data: {
					name: body.name,
					description: body.description,
					dateTime: body.dateTime,
					location: body.location,
				},
			});

			return c.json({
				data: updatedEvent,
				message: "Event updated successfully",
			});
		} catch (error) {
			console.error(`Failed to update event with id=${id}`, error);
			return c.json({ message: "Failed to update event" }, 500);
		}
	})
	.delete("/:id", async (c) => {
		const id = c.req.param("id");

		try {
			await prisma.event.delete({
				where: {
					id: id,
				},
			});

			// Kenapa: Pesan sukses sederhana untuk operasi hapus
			// Tidak ada data yang dibutuhkan karena resources tidak lagi ada
			return c.json({ message: "Event deleted successfully" });
		} catch (error) {
			console.error(`Failed to delete event with id=${id}`, error);
			return c.json({ message: "Failed to delete event" }, 500);
		}
	});
