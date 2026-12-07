import Navbar from '../components/reusable/Navbar';
import SnapshotViewer from '../components/cliente/SnapshotViewer';

export default function Snapshot() {
    return (
        <div className="min-h-screen bg-slate-50 dark:bg-gray-900">
            <Navbar />
            <SnapshotViewer />
        </div>
    );
}