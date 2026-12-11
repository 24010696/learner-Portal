import { Link } from 'react-router-dom'

export default function Landing() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 via-blue-800 to-blue-600 flex flex-col">
      <div className="flex-1 flex items-center justify-center p-4">
        <div className="container mx-auto max-w-6xl flex flex-col lg:flex-row items-center gap-12 lg:gap-16">
          
          {/* Left: Branding & CTA */}
          <div className="flex-1 text-center lg:text-left space-y-6">
            <div className="w-32 h-32 mx-auto lg:mx-0 bg-white/10 backdrop-blur-md rounded-3xl p-4 shadow-2xl border border-white/20">
              <img src="/logo.png" alt="Learner Portal Logo" className="w-full h-full object-contain drop-shadow-lg" />
            </div>
            
            <h1 className="text-4xl lg:text-6xl font-bold text-white tracking-tight">
              Learner Portal
            </h1>
            <p className="text-xl text-blue-200 font-medium">
              Learn • Grow • Achieve
            </p>
            
            <p className="text-lg text-blue-100/90 max-w-xl mx-auto lg:mx-0 leading-relaxed">
              Your all-in-one platform for extra lessons, assignments, and academic success. 
              Join thousands of learners achieving their goals.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start pt-2">
              <Link to="/register" className="px-8 py-4 bg-white text-blue-700 rounded-xl font-bold text-lg hover:bg-blue-50 transition-all shadow-xl hover:shadow-2xl active:scale-95">
                Get Started Free →
              </Link>
              <Link to="/login" className="px-8 py-4 bg-blue-700/40 text-white border border-white/30 rounded-xl font-bold text-lg hover:bg-blue-700/60 transition-all backdrop-blur-sm active:scale-95">
                Sign In
              </Link>
            </div>
          </div>

          {/* Right: Feature Cards */}
          <div className="flex-1 grid grid-cols-2 gap-4 w-full max-w-md">
            <div className="bg-white/10 backdrop-blur-md p-5 rounded-2xl border border-white/20 hover:bg-white/20 transition">
              <div className="text-3xl mb-3">📚</div>
              <h3 className="text-white font-semibold mb-1">Study Notes</h3>
              <p className="text-blue-200 text-sm">Access quality notes anytime</p>
            </div>
            <div className="bg-white/10 backdrop-blur-md p-5 rounded-2xl border border-white/20 mt-8 hover:bg-white/20 transition">
              <div className="text-3xl mb-3">📝</div>
              <h3 className="text-white font-semibold mb-1">Assignments</h3>
              <p className="text-blue-200 text-sm">Submit & track deadlines</p>
            </div>
            <div className="bg-white/10 backdrop-blur-md p-5 rounded-2xl border border-white/20 hover:bg-white/20 transition">
              <div className="text-3xl mb-3"></div>
              <h3 className="text-white font-semibold mb-1">Track Progress</h3>
              <p className="text-blue-200 text-sm">See your improvement</p>
            </div>
            <div className="bg-white/10 backdrop-blur-md p-5 rounded-2xl border border-white/20 mt-8 hover:bg-white/20 transition">
              <div className="text-3xl mb-3">🏆</div>
              <h3 className="text-white font-semibold mb-1">Achieve Goals</h3>
              <p className="text-blue-200 text-sm">Reach your potential</p>
            </div>
          </div>
        </div>
      </div>

      <div className="text-center py-6 text-blue-300/80 text-sm border-t border-white/10">
        © {new Date().getFullYear()} Limpopo Extra Lessons. Empowering education through technology.
      </div>
    </div>
  )
}