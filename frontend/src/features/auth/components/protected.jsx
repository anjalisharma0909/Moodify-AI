import react from 'react'
import {useAuth} from '../hooks/useAuth';
import { Navigate } from 'react-router-dom';

const Protected = (children) => {
 
    const {user, loading} = useAuth()
    const navigate = useNavigate()

    if(!user || loading){
        navigate('/login')
    }

    if(loading){
        return <h1>loading...</h1>
    }

    return children

}

export default Protected;