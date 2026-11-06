import { Helicopter } from 'lucide-react'
import React from 'react'
import Header from '../_components/Header'
import AllWebPatients from './_components/AllWebPatients'
import { PatientAddForm } from './_components/PatientAddForm'
const HealthCheck = () => {
    return (
        <div>
            <div className="p-5 w-full">
                <Header FormToRender={<PatientAddForm/>} FormTitle={"Register Website for Health Check"} FormDescription={"Add a website URL to monitor its uptime, availability, and server response in real time."}/>
                <AllWebPatients/>
            </div>
        </div>
    )
}

export default HealthCheck
