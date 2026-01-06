import z from "zod";

// Kenapa: Skema validasi terpisah untuk operasi create vs update
// Create memerlukan SEMUA field, update mengizinkan update parsial (field opsional)
// Ini mengikuti konvensi RESTful dan mencegah penimpaan yang tidak disengaja

export const createEventValidation = z.object({
	name: z.string().min(1),
	description: z.string().min(1),
	dateTime: z.string().min(1),
	location: z.string().min(1),
});

export const updateEventValidation = z.object({
	name: z.string().min(1).optional(),
	description: z.string().min(1).optional(),
	dateTime: z.string().min(1).optional(),
	location: z.string().min(1).optional(),
});
