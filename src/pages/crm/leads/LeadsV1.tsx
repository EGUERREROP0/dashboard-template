import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';

const LeadsV1 = () => {
  // const [tabs, setTabs] = useState<"overview"|"analytics"|"reports"|"settings">('overview')
  const [searchParams, setSearchParams] = useSearchParams();

  const tabs = searchParams.get('tab') ?? 'overview'


  return (
    <DashboardLayout title="Leads1">
      <div className="space-y-6">
        <h2 className="text-2xl font-semibold text-foreground">Leads1</h2>
        <p className="text-muted-foreground">
          Gestión de leads - Vista 1

          <Tabs value={tabs} className="w-full">
            <TabsList className='bg-red-900 w-full flex justify-around'>
              <TabsTrigger onClick={()=> 
              setSearchParams(prev => {
                prev.set('tab', 'overview')
                return prev
              })} value="overview">Overview</TabsTrigger>
              <TabsTrigger onClick={()=> setSearchParams('?tab=analytics')}  value="analytics">Analytics</TabsTrigger>
              <TabsTrigger onClick={()=> setSearchParams('?tab=reports')}  value="reports">Reports</TabsTrigger>
              <TabsTrigger onClick={()=> setSearchParams('?tab=settings')}  value="settings">Settings</TabsTrigger>
            </TabsList>

            <TabsContent value="overview">
              <h1 className='bg-indigo-500 p-3 rounded-sm text-2xl'>TAB1</h1>
            </TabsContent>
            <TabsContent value="analytics">
              <h1 className='bg-black p-3 rounded-sm text-2xl'>TAB2</h1>
            </TabsContent>
            <TabsContent value="reports">
              <h1 className='bg-gray-500 p-3 rounded-sm text-2xl'>TAB3</h1>
            </TabsContent>
            <TabsContent value="settings">
              <h1 className='bg-green-500 p-3 rounded-sm text-2xl'>TAB4</h1>
            </TabsContent>
          </Tabs>

        </p>
      </div>
    </DashboardLayout>
  );
};

export default LeadsV1;
/*
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs"

export function TabsDemo() {
  return (
    <Tabs defaultValue="overview" className="w-[400px]">
      <TabsList>
        <TabsTrigger value="overview">Overview</TabsTrigger>
        <TabsTrigger value="analytics">Analytics</TabsTrigger>
        <TabsTrigger value="reports">Reports</TabsTrigger>
        <TabsTrigger value="settings">Settings</TabsTrigger>
      </TabsList>
      <TabsContent value="overview">
        <Card>
          <CardHeader>
            <CardTitle>Overview</CardTitle>
            <CardDescription>
              View your key metrics and recent project activity. Track progress
              across all your active projects.
            </CardDescription>
          </CardHeader>
          <CardContent className="text-muted-foreground text-sm">
            You have 12 active projects and 3 pending tasks.
          </CardContent>
        </Card>
      </TabsContent>
      <TabsContent value="analytics">
        <Card>
          <CardHeader>
            <CardTitle>Analytics</CardTitle>
            <CardDescription>
              Track performance and user engagement metrics. Monitor trends and
              identify growth opportunities.
            </CardDescription>
          </CardHeader>
          <CardContent className="text-muted-foreground text-sm">
            Page views are up 25% compared to last month.
          </CardContent>
        </Card>
      </TabsContent>
      <TabsContent value="reports">
        <Card>
          <CardHeader>
            <CardTitle>Reports</CardTitle>
            <CardDescription>
              Generate and download your detailed reports. Export data in
              multiple formats for analysis.
            </CardDescription>
          </CardHeader>
          <CardContent className="text-muted-foreground text-sm">
            You have 5 reports ready and available to export.
          </CardContent>
        </Card>
      </TabsContent>
      <TabsContent value="settings">
        <Card>
          <CardHeader>
            <CardTitle>Settings</CardTitle>
            <CardDescription>
              Manage your account preferences and options. Customize your
              experience to fit your needs.
            </CardDescription>
          </CardHeader>
          <CardContent className="text-muted-foreground text-sm">
            Configure notifications, security, and themes.
          </CardContent>
        </Card>
      </TabsContent>
    </Tabs>
  )
}

*/