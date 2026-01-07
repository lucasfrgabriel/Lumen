'use client';

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from '@/app/components/ui/dropdown-menu';
import { Button } from '../ui/button';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/app/components/ui/tabs';
import { Bell, X } from '@phosphor-icons/react';
import Image from 'next/image';
import { useState } from 'react';

// const notifications = [
//   {
//     id: 1,
//     title: 'Título da Notificação',
//     description:
//       'Uma breve descrição sobre o que se trata essa notificação, fornecendo contexto útil para o usuário.',
//     time: 'há 5 min',
//     icon: '/icon-notification.png',
//   },
//   {
//     id: 2,
//     title: 'Título da Notificação',
//     description:
//       'Uma breve descrição sobre o que se trata essa notificação, fornecendo contexto útil para o usuário.',
//     time: 'há 5 min',
//     icon: '/icon-notification.png',
//   },
//   {
//     id: 3,
//     title: 'Título da Notificação',
//     description:
//       'Uma breve descrição sobre o que se trata essa notificação, fornecendo contexto útil para o usuário.',
//     time: 'há 5 min',
//     icon: '/icon-notification.png',
//   },
//   {
//     id: 4,
//     title: 'Título da Notificação',
//     description:
//       'Uma breve descrição sobre o que se trata essa notificação, fornecendo contexto útil para o usuário.',
//     time: 'há 5 min',
//     icon: '/icon-notification.png',
//   },
// ];

export default function Notification() {
  const [open, setOpen] = useState(false);

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger asChild>
        <Button
          className={`size-8 rounded-full bg-[#F8F9FA] ${
            open ? 'text-[#4000FE]' : 'text-black font-normal'
          }`}
          size="icon"
          variant="ghost">
          <Bell className="size-5" />
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-[451px] p-4 mt-3">
        <div className="flex items-center justify-between text-lg font-medium px-1">
          <p>Notificações</p>
          <Button size="icon" variant="ghost" onClick={() => setOpen(false)}>
            <X className="size-5 text-[#1E1E1E]" />
          </Button>
        </div>

        <Tabs defaultValue="todas" className="mt-3 w-full">
          <TabsList className="flex border-b border-gray-200 px-1">
            <TabsTrigger
              value="todas"
              className="rounded-none border-b-2 border-transparent px-3 pb-2 text-sm font-medium text-muted-foreground data-[state=active]:border-[#4000FE] data-[state=active]:text-[#4000FE]">
              Todas
            </TabsTrigger>
            <TabsTrigger
              value="nao-lidas"
              className="hidden rounded-none border-b-2 border-transparent px-3 pb-2 text-sm font-medium text-muted-foreground data-[state=active]:border-[#4000FE] data-[state=active]:text-[#4000FE]">
              Não lidas
            </TabsTrigger>
          </TabsList>

          <TabsContent value="todas">
            {/* {notifications.length === 0 ? ( */}
            <div className="flex flex-col items-center justify-center py-10 text-center text-muted-foreground">
              <Image src="/noRecords.svg" alt="Sem notificações" width={120} height={120} />
              <p className="mt-4 text-sm">
                Você não tem notificações <br /> dos últimos 30 dias.
              </p>
            </div>
            {/* // ) 
            // : (
            //   <div className="flex flex-col gap-4 py-4">
            //     {notifications.map((notification) => ( */}
            {/* //       <div key={notification.id} className="flex gap-3">
            //         <div className="mt-1">
            //           <div className="w-10 h-10 flex items-center justify-center rounded-md bg-[#F1F0FF]">
            //             <BellRinging size={20} className="text-[#4000FE]" />
            //           </div>
            //         </div>

            //         <div className="flex-1">
            //           <div className="flex justify-between items-start">
            //             <div className="flex items-center gap-2">
            //               <span className="h-2 w-2 rounded-full bg-red-500" />
            //               <h4 className="text-sm font-medium text-black">
            //                 {notification.title}
            //               </h4>
            //             </div>
            //             <span className="text-xs text-muted-foreground text-[#909296]">
            //               {notification.time}
            //             </span>
            //           </div>
            //           <p className="text-xs text-muted-foreground mt-1 text-[#909296]">
            //             {notification.description}
            //           </p>
            //         </div>
            //       </div>
            //     ))}
            //   </div>
            // )} */}
          </TabsContent>

          <TabsContent value="nao-lidas">
            <div className="flex flex-col items-center justify-center py-10 text-center text-muted-foreground">
              <Image src="/noRecords.svg" alt="Sem notificações" width={120} height={120} />
              <p className="mt-4 text-sm">Você não tem notificações não lidas.</p>
            </div>
          </TabsContent>
        </Tabs>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
