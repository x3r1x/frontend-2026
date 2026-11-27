import type {Slide} from "../types/slide.js";
import type {
    BaseSlideObject, ObjectSize,
    SlideObject,
    Vector
} from "../types/objects.js";

function getObjectById(objects: SlideObject[], id: string): SlideObject | undefined {
    return objects.find(object => object.id === id)
}


type TextObjectProps = {
    text: string;
    fontFamily: string;
    fontSize: number;
    fontColor: string;
    type: "text";
}

type ImageObjectProps = {
    src: string;
    type: "image";
}

type AddSlideObjectProps = {
    baseObject: BaseSlideObject,
    props: TextObjectProps | ImageObjectProps
}

function addSlideObject(slide: Slide, {baseObject, props}: AddSlideObjectProps): Slide {
    const object = {
        ...baseObject,
        ...props
    }

    return {
        ...slide,
        objects: [...slide.objects, object]
    }
}

type RemoveObjectsParams = {
    objectIds: string[]
}

function removeObjects(slide: Slide, {objectIds}: RemoveObjectsParams): Slide {
    const newObjectsArray: SlideObject[] = slide.objects.filter(
        (object: SlideObject) => !objectIds.includes(object.id)
    )

    return {
        ...slide,
        objects: newObjectsArray
    }
}

type MoveObjectsParams = {
    objectIds: string[],
    shift: Vector
}

function moveObjects(slide: Slide, {objectIds, shift}: MoveObjectsParams): Slide {
    const newObjectsArray: SlideObject[] = slide.objects.map(object => {
        if (objectIds.includes(object.id)) {
            return {
                ...object,
                position: {
                    x: object.position.x + shift.dx,
                    y: object.position.y + shift.dy
                }
            }
        }

        return object
    })

    return {
        ...slide,
        objects: newObjectsArray
    }
}

type ResizeObjectParams = {
    objectId: string,
    newSize: ObjectSize
}

function resizeObject(slide: Slide, {objectId, newSize}: ResizeObjectParams): Slide {
    return modifyObject(slide, objectId, { size: newSize })
}

function updateTextObjectStyle(slide: Slide, objectId: string, props: TextObjectProps): Slide {
    return modifyObject(slide, objectId, props)
}

function updateTextObjectContent(slide: Slide, objectId: string, content: string): Slide {
    return modifyObject(slide, objectId, { text: content })
}

function updateImageObjectUrl(slide: Slide, objectId: string, imageUrl: string): Slide {
    return modifyObject(slide, objectId, { src: imageUrl })
}

function modifyObject(slide: Slide, objectId: string, payload: Partial<SlideObject>): Slide {
    const newObjects: SlideObject[] = slide.objects.map(object => {
        if (object.id !== objectId) {
            return object
        }

        return {
            ...object,
            ...payload
        } as SlideObject
    })

    return {
        ...slide,
        objects: newObjects
    }
}

export {
    type TextObjectProps,
    type ImageObjectProps,
    getObjectById,
    addSlideObject,
    removeObjects,
    moveObjects,
    resizeObject,
    updateTextObjectStyle,
    updateTextObjectContent,
    updateImageObjectUrl
}