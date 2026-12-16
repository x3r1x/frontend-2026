import {z} from 'zod';

export const BackgroundSchema = z.discriminatedUnion('type', [
    z.object({type: z.literal('solid'), color: z.string()}),
    z.object({type: z.literal('image'), src: z.string()}),
    z.object({type: z.literal('gradient'), colors: z.array(z.string()), angle: z.number()}),
]);

export const BaseSlideObjectSchema = z.object({
    id: z.string(),
    position: z.object({x: z.number(), y: z.number()}),
    size: z.object({width: z.number(), height: z.number()}),
});

export const SlideObjectSchema = z.discriminatedUnion('type', [
    BaseSlideObjectSchema.extend({
        type: z.literal('text'),
        text: z.string(),
        fontFamily: z.string(),
        fontSize: z.number(),
        fontColor: z.string(),
    }),
    BaseSlideObjectSchema.extend({type: z.literal('image'), src: z.string()}),
]);

export const SlideSchema = z.object({
    id: z.string(),
    name: z.string(),
    background: BackgroundSchema,
    objects: z.array(SlideObjectSchema),
});

export const PresentationSchema = z.object({
    id: z.string(),
    name: z.string().min(1).max(200),
    slideCollection: z.array(SlideSchema),
});

export type Background = z.infer<typeof BackgroundSchema>;
export type BaseSlideObject = z.infer<typeof BaseSlideObjectSchema>;
export type SlideObject = z.infer<typeof SlideObjectSchema>;
export type Slide = z.infer<typeof SlideSchema>;
export type Presentation = z.infer<typeof PresentationSchema>;
export type PresentationInput = z.input<typeof PresentationSchema>;
