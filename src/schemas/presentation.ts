import { z } from 'zod';

export const PresentationSchema = z.object({
    id: z.string(),
    name: z.string().min(1).max(200),
    slides: z.array(
        z.object({
            id: z.string(),
            name: z.string(),
            background: z.discriminatedUnion('type', [
                z.object({ type: z.literal('none') }),
                z.object({ type: z.literal('color'), color: z.string() }),
                z.object({ type: z.literal('image'), src: z.string() }),
                z.object({ type: z.literal('gradient'), colors: z.tuple([z.string(), z.string()]), angle: z.number() }),
            ]),
            objects: z.array(
                z.discriminatedUnion('type', [
                    z.object({ type: z.literal('text'), content: z.string(), x: z.number(), y: z.number(), width: z.number(), height: z.number(), fontFamily: z.string(), fontSize: z.number(), fontColor: z.string() }),
                    z.object({ type: z.literal('image'), src: z.string(), x: z.number(), y: z.number(), width: z.number(), height: z.number() }),
                ]),
            ),
        }),
    ),
});

export type PresentationInput = z.infer<typeof PresentationSchema>;
