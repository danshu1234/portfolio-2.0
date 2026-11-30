'use client'

import { ChangeEvent, useEffect, useRef, useState } from "react";
import useCheckReg from "../CheckReg";
import { RingLoader } from "react-spinners";
import getUserEmail from '../getUserEmail'

export default function Home() {

  const { isCheck } = useCheckReg()

  const [trueEmail, setTrueEmail] = useState <string> ('')

  useEffect(() => {
    if (isCheck === true) {
      const getTrueEmail = async () => {
        const resultEmail = await getUserEmail()
        setTrueEmail(resultEmail)
      }
      getTrueEmail()
    }
  }, [isCheck])

  useEffect(() => {
    if (trueEmail !== '') {
      window.location.href = `/users/${trueEmail}`
    }
  }, [trueEmail])

  return (
    <div>
      {isCheck ? <div>
        
      </div> : <RingLoader/>}
    </div>
  );
}
