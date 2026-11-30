'use client'

import useCheckReg from "@/app/CheckReg";
import useGetEmail from "@/app/useGetEmail";
import useGetTrueParamEmail from "@/app/useGetTrueParamEmail";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import styles from './User.module.css';

export default function User() {

    const {} = useCheckReg()

    const { trueEmail } = useGetEmail()
    const { trueParamEmail } = useGetTrueParamEmail()

    const params = useParams()

    const [userProjects, setUserProjects] = useState <{id: string, name: string, comment: string, difficult: string, href: string, photos: string[]}[] | null> (null)
    let showUserProjects;

    if (userProjects) {
        if (userProjects.length !== 0) {
            showUserProjects = <ul className={styles.projectsList}>
                {userProjects.map((item, index) => {
                    return <li key={index} onClick={() => window.location.href = `/users/${params.email}/${item.id}`}>
                        <div>
                            <h3>{item.name}</h3>
                            <p>{item.comment}</p>
                            <p className={styles.difficult}>{item.difficult}</p>
                        </div>
                    </li>
                })}
            </ul>
        } else {
            showUserProjects = <h3 className={styles.empty}>Этот пользователь пока не публиковал проекты</h3>
        }
    } else {
        showUserProjects = <h3 className={styles.loading}>Загрузка...</h3>
    }

    useEffect(() => {
        const getUserProjects = async () => {
            const userProjects = await fetch(`http://localhost:4001/users-controller/get/user/projects/${params.email}`)
            const resultUserProjects = await userProjects.json()
            setUserProjects(resultUserProjects)
        }
        getUserProjects()
    }, [])

    return (
        <div className={styles.container}>   
            {showUserProjects}
            {trueParamEmail === trueEmail ? <p className={styles.createBtn} onClick={() => window.location.href = '/create'}>Создать проект</p> : null}
        </div>
    );
}