   import { useNavigate } from 'react-router-dom'
   import { supabase } from '../lib/supabase'

   export default function LogoutBtn() {
     const navigate = useNavigate()

     const handleLogout = async () => {
       await supabase.auth.signOut()
       navigate('/login', { replace: true })
     }

     return (
       <button 
         onClick={handleLogout}
         className="px-4 py-2 text-sm font-medium text-red-600 bg-red-50 rounded-lg hover:bg-red-100 transition-colors active:scale-95"
       >
         Log Out
       </button>
     )
   }
