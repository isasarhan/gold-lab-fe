'use client'
import Dropdown from '@/components/common/dropdown';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import QueryContent from '@/components/common/query-content';
import { useErrorMessage } from '@/lib/errors/use-error-message';
import { userOptions, useUpdateUser } from '@/queries/users';
import { useQuery } from '@tanstack/react-query';
import UserViewSkeleton from './skeleton';
import { IUser, Role } from '@/types/user';
import { PhoneIcon, UserIcon, Mail } from 'lucide-react';
import Image from 'next/image';
import React, { FC, useState } from 'react';
import { toast } from 'sonner';

export interface ViewUserModuleProps {
    id: string;
}

const ViewUserModule: FC<ViewUserModuleProps> = ({ id }) => {
    const query = useQuery(userOptions(id));

    return (
        <QueryContent query={query} skeleton={<UserViewSkeleton />}>
            {(user) => <UserDetails user={user} />}
        </QueryContent>
    );
};

const UserDetails: FC<{ user: IUser }> = ({ user }) => {
    const getErrorMessage = useErrorMessage();
    const { mutateAsync: updateUser } = useUpdateUser();
    // Changes when a save fails, to put the dropdown back to the saved role.
    const [failures, setFailures] = useState(0);

    const handleChangeRole = async (role: Role | string) => {
        if (role === 'all') return
        try {
            await updateUser({ id: user._id, user: { role } });
            toast.success('updated!');
        } catch (e: any) {
            toast.error(getErrorMessage(e));
            setFailures((count) => count + 1);
        }
    }
    return (
        <div className='flex flex-col gap-5'>
            <div className="flex flex-row gap-5">
                <Card className="w-full">
                    <CardHeader className='flex justify-center items-center'>
                        <Image src={'/images/profile.png'} width={150} height={150} alt='profile image'
                            className='rounded-full border shadow' />
                    </CardHeader>
                    <CardContent >
                        <div className='flex justify-center flex-col items-center gap-2'>
                            <p className='flex  items-center gap-3 text-xl'><UserIcon className='text-primary' />{user.name}</p>
                            <p className='flex items-center gap-3 text-xl'> <Mail className='text-primary' />{user.email}</p>
                            <p className='flex items-center gap-3 text-xl'><PhoneIcon className='text-primary' />{user.phone}</p>
                            <p className='flex items-center gap-3 text-xl'>
                                <Dropdown key={`${user.role}-${failures}`} defaultvalue={user.role} placeholder='Select Rank' options={Object.values(Role).map((role) => {
                                    return { key: role, value: role, label: role }
                                })} handleDropdownChange={handleChangeRole} />
                            </p>
                        </div>
                    </CardContent>
                    <CardFooter>
                    </CardFooter>
                </Card>
            </div>
        </div>
    );
};

export default ViewUserModule;