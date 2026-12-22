import ActionButton from './general/actionButton/ActionButton.js'
import {useRef, useCallback} from 'react'
import {useAppDispatch} from '../utils/useAppDispatch.js'
import {validatePresentation} from '../utils/validate.js'
import {setPresentation} from '../store/slices/presentationSlice.js'
import {clearHistory} from '../store/slices/historySlice.js'
import {setToast} from '../store/slices/uiSlice.js'
import type {PresentationInput} from '../schemas/presentation.js'
import {useNavigate} from 'react-router-dom'
import {savePresentationAsync} from '../store/slices/serverSlice.js'

type ImportButtonProps = {
    presentationId?: string
    onImport?: () => void
}

function ImportButton({presentationId, onImport}: ImportButtonProps) {
    const navigate = useNavigate()
    const dispatch = useAppDispatch()
    const fileInputRef = useRef<HTMLInputElement>(null)

    const handleFileChange = useCallback(async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0]

        if (!file) {
            return
        }

        try {
            const text = await file.text()

            let parsed: unknown
            try {
                parsed = JSON.parse(text)
            } catch {
                dispatch(setToast({message: 'Invalid JSON', type: 'error'}))
                return
            }

            const validation = validatePresentation(parsed)

            if (!validation.ok) {
                const errorList = validation.errors.join('\n')
                dispatch(setToast({message: `Invalid structure:\n${errorList}`, type: 'error'}))
                return
            }

            const presentation = validation.data as PresentationInput

            if (presentationId !== undefined) {
                if (!window.confirm('Confirm automatic editing?')) {
                    return
                }

                presentation.id = presentationId
            } else {
                presentation.id = await dispatch(savePresentationAsync({...presentation, id: ''})).unwrap()
            }

            dispatch(setPresentation(presentation))
            dispatch(clearHistory())
            onImport?.()

            if (presentationId === undefined) {
                navigate(`/editor/${presentation.id}`)
            }

            dispatch(setToast({message: `Loaded: ${presentation.name}`, type: 'success'}))
        } catch {
            dispatch(setToast({message: 'Error loading file', type: 'error'}))
        } finally {
            if (fileInputRef.current) {
                fileInputRef.current.value = ''
            }
        }
    }, [dispatch, navigate, presentationId, onImport])

    return (
        <>
            <input
                ref={fileInputRef}
                type="file"
                accept=".json"
                onChange={handleFileChange}
                style={{display: 'none'}}
            />
            <ActionButton onClick={() => fileInputRef.current?.click()}>
                Load JSON
            </ActionButton>
        </>
    )
}

export default ImportButton
