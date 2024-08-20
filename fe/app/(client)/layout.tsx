import { ReactNode } from 'react';

import Header from '@/components/shared/Header';

interface LayoutProps {
    children: ReactNode;
}

export default function Layout({ children }: LayoutProps) {
    return (
        <div className='flex'>
            <Header />
            <div className='flex-1'>{children}</div>
        </div>
    );
}
