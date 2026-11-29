import {app} from '../firebase'
import {GoogleAuthProvider, signInWithPopup, getAuth} from 'firebase/auth'
import {useDispatch} from 'react-redux'
import {signInSuccess} from '../redux/user/userSlice'
import {useNavigate} from 'react-router-dom'

export default function OAuth() {
    const dispatch=useDispatch();
    const navigate=useNavigate();

    const auth=getAuth(app);
    const handleClick=async (e)=>{
        e.stopPropagation();
        const provider=new GoogleAuthProvider();
        provider.setCustomParameters({prompt:'select_account'});

        try{
            const resultsFromGoogle=await signInWithPopup(auth, provider);
            const res=await fetch('/api/auth/google', {
                method:"POST",
                headers:{'Content-Type':'application/json'},
                body:JSON.stringify({
                    idToken: await resultsFromGoogle.user.getIdToken()
                })
            });

            const data=await res.json();
            if(res.ok){
                dispatch(signInSuccess(data));
                return navigate('/');
            }
            console.error(data.message || "Google sign-in failed.");
        }catch(err){
            console.error(err.message)
        }
    }
  return (
        <button
          type="button"
          className="w-full flex items-center justify-center gap-3 border border-line bg-card text-ink rounded-md px-4 py-2.5 text-sm font-medium hover:border-accent hover:text-accent transition-colors"
          onClick={(e)=>handleClick(e)}
        >
          <i className="fa-brands fa-google"></i>
          Continue with Google
        </button>
  )
}
