import ActionButton from "../components/general/actionButton/ActionButton.js"
import ImportButton from "../components/ImportButton.js"
import {useAppDispatch} from '../utils/useAppDispatch.js';
import {clearHistory} from '../store/slices/historySlice.js';
import {setToast} from '../store/slices/uiSlice.js';
import {useEffect, useState} from 'react';
import {Link} from 'react-router-dom';
import AppIcon from '../components/header/appIcon/AppIcon.js';
import ThemeSwitcher from '../components/header/themeSwitcher/ThemeSwitcher.js';
import {SCALES_CONSTANTS} from '../AppConstants.js';
import type {Presentation} from '../schemas/presentation.js';
import {logout} from '../services/auth.js';
import {removePresentationAsync, fetchPresentations} from '../store/slices/serverSlice.js';
import useTheme from '../utils/themeContext/useTheme.js';
import SlideView from '../views/slideView/SlideView.js';
import style from './PresentationsPage.module.css';

function PresentationsPage() {
    const dispatch = useAppDispatch();
    const [loadError, setLoadError] = useState(false);
    const {theme} = useTheme();
    const [presentations, setPresentations] = useState<Presentation[]>([]);
    const [loading, setLoading] = useState(true);
    const [deleting, setDeleting] = useState<string | null>(null);

    useEffect(() => {
        if (loading) {
            dispatch(fetchPresentations()).unwrap()
                .then(setPresentations)
                .catch(() => setLoadError(true))
                .finally(() => setLoading(false));
        }
    }, [dispatch, loading]);

    async function handleDelete({id}: Presentation) {
        if (deleting) return;
        setDeleting(id);
        try {
            await dispatch(removePresentationAsync(id)).unwrap();
            dispatch(clearHistory());
            setPresentations(prev => prev.filter(p => p.id !== id));

            dispatch(setToast({message: 'Presentation deleted', type: 'success'}));
        } catch {
            dispatch(setToast({message: 'Could not delete presentation', type: 'error'}));
        } finally {
            setDeleting(null);
        }
    }

    const containerDarkClassName = theme === "dark"
        ? style.containerDark
        : ""

    const headerDarkClassName = theme === "dark"
        ? style.headerDark
        : ""

    const cardDarkClassName = theme === "dark"
        ? style.cardDark
        : ""

    const previewDarkClassName = theme === "dark"
        ? style.previewDark
        : ""

    const deleteDarkClassName = theme === "dark"
        ? style.deleteDark
        : ""

    return (
        <div className={style.container + " " + containerDarkClassName}>
            <div className={style.header + " " + headerDarkClassName}>
                <AppIcon/>
                <ThemeSwitcher/>
                <Link className={style.logout} to="/login" onClick={logout}>Выйти</Link>
            </div>

            <div className={style.main}>
                <div className={style.heading}>
                    <h1 className={style.title}>Мои презентации</h1>
                    <div className={style.headingActions}>
                        <ActionButton to="/editor">+ Создать презентацию</ActionButton>
                        <ImportButton/>
                    </div>
                </div>

                {loading && <p>Загрузка презентаций</p>}

                {loadError && <div>
                    <p>
                        Не удалось загрузить презентации.
                    </p>

                    <button onClick={() => {
                        setLoadError(false);
                        setLoading(true);
                    }}>Повторить</button>
                </div>}

                {!loading && !loadError && !presentations.length &&
                    <Link className={style.card + " " + cardDarkClassName + " " + style.empty} to="/editor">+ Создать
                        первую презентацию</Link>
                }

                <ul className={style.grid}>
                    {presentations.map(p => (
                        <li className={style.card + " " + cardDarkClassName} key={p.id}>
                            <Link to={`/editor/${p.id}`} className={style.edit}>
                                <div className={style.cover}>
                                    {
                                        p.slideCollection.length
                                            ? <SlideView
                                                slide={p.slideCollection[0]}
                                                objectsEditable={false}
                                                selectedObjectIds={[]}
                                                scale={SCALES_CONSTANTS.SELECTED_SLIDE}
                                            />
                                            : 'Нет слайдов'
                                    }
                                </div>

                                <h2 className={style.name}>{p.name}</h2>
                            </Link>

                            <div className={style.actions}>
                                <Link className={style.preview + " " + previewDarkClassName}
                                      to={`/view/${p.id}`}>Просмотр</Link>

                                <button disabled={deleting !== null}
                                    className={style.delete + " " + deleteDarkClassName}
                                    onClick={() => handleDelete(p)}
                                >
                                    {
                                        deleting === p.id
                                            ? 'Удаление'
                                            : 'Удалить'
                                    }
                                </button>
                            </div>
                        </li>
                    ))}
                </ul>
            </div>
        </div>
    );
}

export default PresentationsPage;
