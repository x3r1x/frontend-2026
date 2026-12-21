import {useAppDispatch} from './useAppDispatch.js'
import {setToast} from '../store/slices/uiSlice.js'
import {validatePresentation} from './validate.js'
import type {Presentation} from '../schemas/presentation.js'

export default function useJsonExport() {
    const dispatch = useAppDispatch()

    const exportToJson = (presentation: Presentation) => {
        const validation = validatePresentation(presentation)

        if (!validation.ok) {
            const errorList = validation.errors.join('\n')
            dispatch(setToast({message: `Export error:\n${errorList}`, type: 'error'}))
            return
        }

        try {
            const jsonString = JSON.stringify(presentation, null, 2)
            const blob = new Blob([jsonString], {type: 'application/json'})
            const url = URL.createObjectURL(blob)

            const link = document.createElement('a')
            link.href = url
            link.download = `${presentation.name || 'presentation'}.json`
            document.body.appendChild(link)
            link.click()
            document.body.removeChild(link)
            URL.revokeObjectURL(url)

            dispatch(setToast({message: 'Presentation saved to file', type: 'success'}))
        } catch {
            dispatch(setToast({message: 'Error saving file', type: 'error'}))
        }
    }

    return {exportToJson}
}
