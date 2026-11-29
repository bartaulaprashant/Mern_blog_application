import { useState, useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { useSelector } from 'react-redux'
import DashSidebar from '../components/DashSidebar'
import DashProfile from '../components/DashProfile'
import DashPost from '../components/DashPost'
import DashUsers from '../components/DashUsers'
import DashboardComponent from '../components/DashboardComponent'
import SavedContent from './SavedContent'
import AnalyticsDashboard from '../components/AnalyticsDashboard'

export default function Dashboard() {
  const location = useLocation();
  const { currentUser } = useSelector((state) => state.user);
  const isAdmin = Boolean(currentUser?.validUser?.isAdmin);
  const [tab, setTab] = useState(isAdmin ? 'dash' : 'saved');

  useEffect(() => {
    const urlParams = new URLSearchParams(location.search);
    setTab(urlParams.get('tab') || (isAdmin ? 'dash' : 'saved'));
  }, [location.search, isAdmin]);

  return (
    <div className="flex flex-col md:flex-row min-h-screen">
      <div className="md:w-[260px] shrink-0 md:min-h-screen md:sticky md:top-0 md:self-start">
        <DashSidebar />
      </div>

      <main className="flex-1 min-w-0">
        {tab === 'profile' && <DashProfile />}
        {tab === 'posts' && <DashPost />}
        {tab === 'users' && <DashUsers />}
        {tab === 'dash' && (isAdmin ? <DashboardComponent /> : <SavedContent />)}
        {tab === 'saved' && <SavedContent />}
        {tab === 'analytics' && <AnalyticsDashboard />}
      </main>
    </div>
  )
}
