'use client';

import { useTheme } from 'next-themes';

import { Button } from '@/components/ui/button';

interface ThemeSwitchProps {}

export default function ThemeSwitch({}: ThemeSwitchProps) {
    const { setTheme, resolvedTheme } = useTheme();

    const handleButtonClick = () => {
        if (resolvedTheme === 'dark') {
            setTheme('light');
        } else {
            setTheme('dark');
        }
    };

    return (
        <div>
            <Button onClick={handleButtonClick}>Switch</Button>
        </div>
    );
}
