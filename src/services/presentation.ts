import type {Presentation} from "../schemas/presentation.ts";
import {PresentationSchema} from '../schemas/presentation.js';

const API_BASE = 'http://localhost:3000/api';

async function getPresentations(): Promise<Presentation[]> {
    const token = localStorage.getItem('token')
    const response = await fetch(`${API_BASE}/presentations`, {
        headers: {Authorization: `Bearer ${token}`}
    })

    if (!response.ok) {
        throw new Error('Загрузка презентации неуспешна')
    }

    const data = await response.json()

    return Promise.all(
        data.map((item: { id: string }) => getPresentation(item.id))
    )
}

async function getPresentation(id: string): Promise<Presentation> {
    const token = localStorage.getItem('token')

    const response = await fetch(`${API_BASE}/presentations/${id}`, {
        headers: {Authorization: `Bearer ${token}`},
    });

    if (!response.ok) {
        throw new Error('Load presentation failed')
    }

    const data = await response.json()

    return PresentationSchema.parse({
        ...JSON.parse(data.data),
        id: data.id,
        name: data.name,
    })
}

async function savePresentation(presentation: Presentation): Promise<string> {
    const result = PresentationSchema.safeParse(presentation)
    if (!result.success) {
        throw new Error(`Validation failed: ${result.error.message}`)
    }

    const token = localStorage.getItem('token')
    const method = presentation.id ? 'PUT' : 'POST'

    const url = presentation.id
        ? `${API_BASE}/presentations/${presentation.id}`
        : `${API_BASE}/presentations`

    const response = await fetch(url, {
        method,
        headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({name: result.data.name, data: JSON.stringify(result.data)}),
    })

    if (!response.ok) {
        throw new Error('Save failed')
    }

    if (presentation.id) {
        return presentation.id
    }

    const {id} = await response.json()
    if (!id) {
        throw new Error('Missing presentation id')
    }

    return id
}

async function deletePresentation(id: string): Promise<void> {
    const token = localStorage.getItem('token');
    const res = await fetch(`${API_BASE}/presentations/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) throw new Error('Delete failed');
}

export {
    getPresentation,
    getPresentations,
    savePresentation,
    deletePresentation
}