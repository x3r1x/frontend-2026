import style from "./PreviewOverlay.module.css"
import type {Presentation} from "../../types/presentation.js";
import SlideView from "../slideView/SlideView.js";
import {useEffect, useState} from "react";
import {onNextSlideClick, onPreviousSlideClick} from "./PreviewOverlayActions.ts";

type PreviewOverlayProps = {
    presentation: Presentation,
    onClose: () => void
}

function getScale() {
    return Math.min(window.innerWidth / 1920, Math.max(1, window.innerHeight - 120) / 1080);
}

function PreviewOverlay(props: PreviewOverlayProps) {
    const [currentSlide, setCurrentSlide] = useState(0);

    const [scale, setScale] = useState(getScale);
    useEffect(() => {
        const resize = () => setScale(getScale());
        window.addEventListener('resize', resize);
        return () => window.removeEventListener('resize', resize);
    }, []);

    const {presentation, onClose} = props;
    const slidesTotal = presentation.slideCollection.length;

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'ArrowRight' || e.key === ' ') {
                e.preventDefault();
                onNextSlideClick(slidesTotal, currentSlide, setCurrentSlide);
            }
            if (e.key === 'ArrowLeft') onPreviousSlideClick(currentSlide, setCurrentSlide);
            if (e.key === 'Escape') onClose();
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [currentSlide, slidesTotal, onClose]);

    return (
        <div className={style.container}>
            <div className={style.upperPanel}>
                <p className={style.presentationName}>
                    {presentation.name}
                </p>

                <a className={style.closeButton} onClick={onClose}>
                    x
                </a>
            </div>

            {slidesTotal ? (
                <SlideView
                    slide={presentation.slideCollection[currentSlide]}
                    selectedObjectIds={[]}
                    scale={scale}
                    objectsEditable={false}
                />
            ) : <p style={{color: "#fff"}}>Нет слайдов</p>}

            <div className={style.bottomPanel}>
                <a onClick={() => onPreviousSlideClick(currentSlide, setCurrentSlide)}>
                    {"<"}
                </a>

                <p>
                    {slidesTotal ? currentSlide + 1 : 0} / {slidesTotal}
                </p>

                <a onClick={() => onNextSlideClick(slidesTotal, currentSlide, setCurrentSlide)}>
                    {">"}
                </a>
            </div>
        </div>
    )
}

export default PreviewOverlay;
