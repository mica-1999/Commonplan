import Navbar from '../components/reusable/Navbar';
import EditorSection from '../components/editor/EditorSection';

export default function Editor() {
    return (
        <div className="min-h-screen bg-slate-50 dark:bg-gray-900">
            <Navbar />
            <EditorSection />
        </div>
    );
}