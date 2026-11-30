'use client'

import { ChangeEvent, useEffect, useRef, useState } from "react";
import { v4 as uuidv4 } from 'uuid';
import useCheckReg from "../CheckReg";
import styles from './Create.module.css';

export default function Create() {

    const {} = useCheckReg()

    const [photos, setPhotos] = useState <{id: string, base64: string, file: File}[]> ([])
    const [difficultStars, setDifficultStars] = useState <string[]> (['☆', '☆', '☆', '☆', '☆'])
    const [name, setName] = useState <string> ('')
    const [comment, setComment] = useState <string> ('')
    const [gitHub, setGitHub] = useState <string> ('')

    const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
        const files = event.target.files;  
        if (files) {
            const file = files[0];
            if (file) {                  
                const reader = new FileReader();               
                reader.onload = (e) => {
                    const result = e.target?.result;
                    if (typeof result === 'string') {

                        setPhotos([...photos, {id: uuidv4(), base64: result, file: file}])
                    }
                };
                reader.readAsDataURL(file); 
            }
        }                             
    }

    return (
        <div className={styles.container}>
            <h2>Создание проекта</h2>
            <input placeholder="Название" onChange={((event: ChangeEvent<HTMLInputElement>) => setName(event.target.value))}/>
            <p className={styles.label}>Сложность: </p>
            <ul className={styles.starsList}>
                {difficultStars.map((item, index) => {
                    return <li key={index} onMouseEnter={() => {
                        const newDifficultStars = difficultStars.map((el, ind) => {
                            console.log('Index: ')
                            console.log(index)
                            console.log('Ind')
                            console.log(ind)
                            if (ind <= index) {
                                return '★'
                            } else {
                                return '☆'
                            }
                        })
                        setDifficultStars(newDifficultStars)
                    }}>{item}</li>
                })}
            </ul>
            <textarea onChange={((event: ChangeEvent<HTMLTextAreaElement>) => setComment(event.target.value))} placeholder="Описание"/><br/>
            <input
                type="file"
                onChange={handleFileChange}
            />
            {photos.length !== 0 ? <ul className={styles.photosList}>
                {photos.map((item, index) => {
                    return <li key={index}>
                        <p className={styles.removePhoto} onClick={() => setPhotos(photos.filter(el => el.id !== item.id))}>X</p>
                        <img src={item.base64}/>
                    </li>
                })}
            </ul> : null}
            <p className={styles.label}>Ссылка на GitHub: </p>
            <input placeholder="GitHub" onChange={((event: ChangeEvent<HTMLInputElement>) => setGitHub(event.target.value))}/>
            <button className={styles.submitBtn} onClick={async() => {
                if (name !== '') {
                    if (comment !== '') {
                        if (difficultStars.includes('★')) {
                            if (gitHub !== '') {
                                if (photos.length !== 0) {
                                    const formData = new FormData()
                                    for (let file of photos) {
                                        formData.append('photo', file.file)
                                    }
                                    formData.append('name', name)
                                    formData.append('comment', comment)
                                    formData.append('difficultStars', difficultStars.join(''))
                                    formData.append('gitHub', gitHub)
                                    const createProject = await fetch('http://localhost:4001/users-controller/create/project', {
                                        method: "POST",
                                        body: formData,
                                        credentials: 'include',
                                    })
                                    const resultCreateProject = await createProject.text()
                                    if (resultCreateProject === 'OK') {
                                        window.location.href = '/home'
                                    }
                                } else {
                                    alert('Добавьте хотя бы одно фото проекта')
                                }
                            } else {
                                alert('Добавьте ссылку на проект в GitHub')
                            }
                        } else {
                            alert('Добавьте оценку сложности проекта')
                        }
                    } else {
                        alert('Добавьте описание проекта')
                    }
                } else {
                    alert('Добавьте имя проекта')
                }
            }}>Опубликовать проект</button>
        </div>
    );
}