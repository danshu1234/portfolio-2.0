'use client'

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import JSZip from "jszip";
import useGetTrueParamEmail from '../../../useGetTrueParamEmail'
import useCheckReg from "@/app/CheckReg";
import styles from './Project.module.css';


export default function Project() {
    
    const {} = useCheckReg()

    const params = useParams()

    const { trueParamEmail } = useGetTrueParamEmail()

    const [project, setProject] = useState <{id: string, name: string, comment: string, difficult: string, href: string, photos: string[]} | null | boolean> (null)
    let showProject;

    if (project !== null) {
        if (typeof project === 'boolean') {
            showProject = <h3 className={styles.notFound}>Проект не найден</h3>
        } else {
            showProject = <div>
                <div className={styles.header}>
                    <h2 className={styles.title}>{project.name}</h2>
                    <p className={styles.difficult}>{project.difficult}</p>
                </div>

                <div className={styles.section}>
                    <p className={styles.sectionLabel}>Описание</p>
                    <p className={styles.description}>{project.comment}</p>
                </div>

                <div className={styles.section}>
                    <a
                        href={project.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={styles.githubCard}
                    >
                        <svg className={styles.githubIcon} viewBox="0 0 24 24" aria-hidden="true">
                            <path d="M12 .5C5.73.5.5 5.73.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56v-2c-3.2.7-3.87-1.54-3.87-1.54-.53-1.34-1.29-1.7-1.29-1.7-1.05-.72.08-.71.08-.71 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.23-1.28-5.23-5.69 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11.1 11.1 0 0 1 5.8 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.84 1.19 3.1 0 4.42-2.69 5.39-5.25 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.68.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.73 18.27.5 12 .5z"/>
                        </svg>
                        <span>GitHub: <span className={styles.githubHref}>{project.href}</span></span>
                    </a>
                </div>

                <div className={styles.section}>
                    <p className={styles.sectionLabel}>Галерея ({project.photos.length})</p>
                    <ul className={styles.photosList}>
                        {project.photos.map((item, index) => {
                            return <li key={index}>
                                <img src={item} alt={`Фото проекта ${index + 1}`}/>
                            </li>
                        })}
                    </ul>
                </div>
            </div>
        }
    } else {
        showProject = <h3 className={styles.loading}>Загрузка...</h3>
    }

    useEffect(() => {
        if (trueParamEmail !== '') {
            const getProjectInfo = async () => {
                const email = trueParamEmail
                console.log(`Email: ${trueParamEmail}`)
                const projectId = params.projectId
                const projectInfo = await fetch('http://localhost:4001/users-controller/get/project', {
                    method: "POST",
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({ email, projectId }),
                })
                const contentType = projectInfo.headers.get('Content-Type')
                console.log('Content type: ')
                console.log(contentType)
                if (contentType) {
                    if (contentType.includes('application/json')) {
                        setProject(false)
                    } else {
                        const blob = await projectInfo.blob();
                        const zip = await JSZip.loadAsync(blob);

                        let base64Photos: string[] = [];
                        let metadata: any = null;

                        console.log('Files: ')
                        console.log(Object.entries(zip.files))

                        for (const [filename, file] of Object.entries(zip.files)) {

                            if (file.dir) continue;

                            console.log(filename)

                            if (filename === 'metadata.json') {
                                const jsonString = await file.async('string');
                                metadata = JSON.parse(jsonString);
                                continue;
                            } else {
                                const base64Content = await file.async('base64');   
                                const ext = filename.split('.').pop()?.toLowerCase();
                                const mime = ext === 'png' ? 'image/png' : 'image/jpeg'; 
                                const dataUrl = `data:${mime};base64,${base64Content}`; 
                                base64Photos.push(dataUrl); 
                            }
                        }
                        setProject({id: metadata.id, name: metadata.name, comment: metadata.comment, difficult: metadata.difficult, href: metadata.href, photos: base64Photos})
                    }
                }
            }
            getProjectInfo()
        }
    }, [trueParamEmail])

    return (
        <div className={styles.container}>   
            {showProject}
        </div>
    );
}