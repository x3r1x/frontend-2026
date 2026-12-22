import {useEffect, useState} from 'react';
import PreviewOverlay from '../views/previewOverlay/PreviewOverlay.js';
import {Link, useParams, useNavigate} from 'react-router-dom';
import {fetchPresentation} from '../store/slices/serverSlice.js'
import {useAppDispatch} from '../utils/useAppDispatch.js';
import type {Presentation} from '../schemas/presentation.js';

function ViewPage() {
    const {id} = useParams<{ id: string }>();
    const navigate = useNavigate();
    const dispatch = useAppDispatch();
    const [presentation, setPresentation] = useState<Presentation | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!id) {
            return
        }

        dispatch(fetchPresentation(id)).unwrap()
            .then(data => {
                setPresentation(data);
                setLoading(false);
            })
            .catch(() => {
                setError('Could not load presentation');
                setLoading(false);
            });
    }, [dispatch, id]);

    if (loading) {
        return <div role="status">Загрузка...</div>;
    }

    if (error || !presentation) {
        return <div>{error || 'Could not load presentation'} <Link to="/">Мои презентации</Link></div>;
    }

    return <PreviewOverlay presentation={presentation} onClose={() => navigate('/')}/>;
}

export default ViewPage;
