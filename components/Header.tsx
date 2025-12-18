
import React from 'react';
import { useNavigate } from 'react-router-dom';

interface HeaderProps {
    onOpenCreateModal: () => void;
    isCreateDisabled: boolean;
}

const Header: React.FC<HeaderProps> = () => {
    const navigate = useNavigate();

    return (
        <header className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm sticky top-0 z-20 shadow-sm border-b border-gray-100 dark:border-gray-800">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-center items-center py-5">
                    <h1 
                        onClick={() => navigate('/')} 
                        className="text-2xl font-black text-gray-900 dark:text-white cursor-pointer hover:opacity-80 transition-opacity tracking-tighter uppercase"
                    >
                        GAME HUB
                    </h1>
                </div>
            </div>
        </header>
    );
};

export default Header;