import React from 'react';
import { cn } from '@/lib/utils';

export interface RoleBadgeProps {
    role: string;
    className?: string;
}

export const RoleBadge: React.FC<RoleBadgeProps> = ({ role, className }) => {
    let bgColor = "bg-gray-100";
    let textColor = "text-gray-800";
    let borderColor = "border-gray-200";
    let label = role;

    if (role === 'ADMIN' || role === 'ADMINISTRADOR') {
        bgColor = "bg-red-600";
        textColor = "text-white";
        borderColor = "border-red-700";
        label = "Administrador";
    } else if (role === 'QUIMICO' || role === 'QA_MANAGER') {
        bgColor = "bg-blue-600";
        textColor = "text-white";
        borderColor = "border-blue-700";
        label = "Químico / Calidad";
    } else if (role === 'BODEGA' || role === 'OPERATOR') {
        bgColor = "bg-orange-500";
        textColor = "text-black";
        borderColor = "border-orange-600";
        label = "Bodega / Almacén";
    }

    return (
        <span className={cn(
            "px-2 py-0.5 rounded-full text-xs font-bold whitespace-nowrap border",
            bgColor,
            textColor,
            borderColor,
            className
        )}>
            {label}
        </span>
    );
};
