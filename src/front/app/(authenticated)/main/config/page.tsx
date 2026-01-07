"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/app/components/ui/tabs";
import { PageTitle } from "@/app/components/ui/page-title";
import { RolesTab } from "./roles-tab";
import { UsersTab } from "./users-tab";

export default function ConfigPage() {
  return (
    <div className="container mx-auto p-6">
      <PageTitle
        title="Configurações"
      />

      <Tabs defaultValue="roles" className="mt-6">
        <TabsList>
          <TabsTrigger value="roles">Cargos & Acessos</TabsTrigger>
          <TabsTrigger value="users">Usuários</TabsTrigger>
        </TabsList>

        <TabsContent value="roles" className="mt-6">
          <RolesTab />
        </TabsContent>

        <TabsContent value="users" className="mt-6">
          <UsersTab />
        </TabsContent>

        <TabsContent value="general">
          <div className="text-muted-foreground">Em desenvolvimento...</div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

