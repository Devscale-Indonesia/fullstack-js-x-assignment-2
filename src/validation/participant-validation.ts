import z from "zod";

// Kenapa: Sanitasi input sangat penting untuk integritas data
// trim() menghapus spasi yang tidak disengaja, toLowerCase() memastikan konsistensi email
// Peningkatan kecil ini mencegah masalah kualitas data dari waktu ke waktu

// Validasi parameter query untuk GET /participants?eventId=xxx
// Kenapa: Validasi terpisah untuk bagian berbeda dari request (query, body, params)
export const getParticipantsQueryValidation = z.object({
	eventId: z.string().trim(),
});

// Validasi parameter route untuk PATCH/DELETE /participants/:id
// Kenapa: Parameter path juga membutuhkan validasi - memastikan kita mendapatkan ID yang valid
export const participantParamValidation = z.object({
	id: z.string().trim(),
});

export const participantBodySchema = z.object({
	name: z.string().trim().min(1, "Name is required"),
	email: z.email().transform((val) => val.toLowerCase().trim()),
	eventId: z.string().trim(),
});

export const updateParticipantValidation = z.object({
	name: z.string().trim().optional(),
	email: z
		.email()
		.transform((val) => val.toLowerCase().trim())
		.optional(),
	eventId: z.string().trim().optional(),
});
