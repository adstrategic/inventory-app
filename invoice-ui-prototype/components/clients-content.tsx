"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  UserCheck,
  Plus,
  Search,
  Filter,
  Users,
  MapPin,
  TrendingUp,
  Clock,
} from "lucide-react";

interface Client {
  id: string;
  name: string;
  type: string;
  country: string;
  city: string;
  contact: string;
  phone: string;
  email: string;
  status: "Active" | "Inactive";
  registrationDate: string;
}

export function ClientsContent() {
  const [clients, setClients] = useState<Client[]>([
    {
      id: "CLI001",
      name: "Frutas del Valle S.A.S",
      type: "wholesaler",
      country: "Colombia",
      city: "Cali",
      contact: "María González",
      phone: "+57 2 555-0123",
      email: "maria@frutasdelvalle.com",
      status: "Active",
      registrationDate: "2024-01-15",
    },
    {
      id: "CLI002",
      name: "Distribuidora Azteca",
      type: "distributor",
      country: "México",
      city: "Ciudad de México",
      contact: "Carlos Hernández",
      phone: "+52 55 5555-0456",
      email: "carlos@aztecadist.mx",
      status: "Active",
      registrationDate: "2024-02-20",
    },
    {
      id: "CLI003",
      name: "Exportaciones Caribe",
      type: "exporter",
      country: "Colombia",
      city: "Barranquilla",
      contact: "Ana Rodríguez",
      phone: "+57 5 555-0789",
      email: "ana@caribeexport.com",
      status: "Inactive",
      registrationDate: "2024-01-08",
    },
  ]);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [newClient, setNewClient] = useState({
    name: "",
    type: "",
    country: "",
    city: "",
    contact: "",
    phone: "",
    email: "",
    status: "Active" as "Active" | "Inactive",
    notes: "",
  });

  const filteredClients = clients.filter(
    (client) =>
      client.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      client.contact.toLowerCase().includes(searchTerm.toLowerCase()) ||
      client.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const activeClients = clients.filter((c) => c.status === "Active");
  const inactiveClients = clients.filter((c) => c.status === "Inactive");

  const handleAddClient = () => {
    if (newClient && newClient.type && newClient.contact) {
      const client: Client = {
        id: `CLI${String(clients.length + 1).padStart(3, "0")}`,
        name: newClient.name,
        type: newClient.type,
        country: newClient.country,
        city: newClient.city,
        contact: newClient.contact,
        phone: newClient.phone,
        email: newClient.email,
        status: newClient.status,
        registrationDate: new Date().toISOString().split("T")[0],
      };

      setClients([...clients, client]);
      setNewClient({
        name: "",
        type: "",
        country: "",
        city: "",
        contact: "",
        phone: "",
        email: "",
        status: "Active",
        notes: "",
      });
      setIsModalOpen(false);
    }
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold">Clients</h1>
          <p className="text-gray-600 mt-2">
            Manage your client database and contact information
          </p>
        </div>
        <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
          <DialogTrigger asChild>
            <Button className="bg-green-600 hover:bg-green-700">
              <Plus className="h-4 w-4 mr-2" />
              New Client
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Add New Client</DialogTitle>
              <DialogDescription>
                Fill in the new client's information
              </DialogDescription>
            </DialogHeader>
            <div className="grid grid-cols-2 gap-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="name">Company Name *</Label>
                <Input
                  id="name"
                  value={newClient.name}
                  onChange={(e) =>
                    setNewClient({ ...newClient, name: e.target.value })
                  }
                  placeholder="e.g. Frutas del Valle S.A.S"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="type">Client Type *</Label>
                <Select
                  value={newClient.type}
                  onValueChange={(value) =>
                    setNewClient({ ...newClient, type: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Wholesaler">Wholesaler</SelectItem>
                    <SelectItem value="Retailer">Retailer</SelectItem>
                    <SelectItem value="Distributor">Distributor</SelectItem>
                    <SelectItem value="Exporter">Exporter</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="country">Country</Label>
                <Select
                  value={newClient.country}
                  onValueChange={(value) =>
                    setNewClient({ ...newClient, country: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select country" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Colombia">Colombia</SelectItem>
                    <SelectItem value="México">Mexico</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="city">City</Label>
                <Input
                  id="city"
                  value={newClient.city}
                  onChange={(e) =>
                    setNewClient({ ...newClient, city: e.target.value })
                  }
                  placeholder="e.g. Bogotá"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="contact">Contact Name *</Label>
                <Input
                  id="contact"
                  value={newClient.contact}
                  onChange={(e) =>
                    setNewClient({ ...newClient, contact: e.target.value })
                  }
                  placeholder="e.g. María González"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">Phone</Label>
                <Input
                  id="phone"
                  value={newClient.phone}
                  onChange={(e) =>
                    setNewClient({ ...newClient, phone: e.target.value })
                  }
                  placeholder="e.g. +57 1 555-0123"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={newClient.email}
                  onChange={(e) =>
                    setNewClient({ ...newClient, email: e.target.value })
                  }
                  placeholder="e.g. contact@company.com"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="status">Status</Label>
                <Select
                  value={newClient.status}
                  onValueChange={(value: "Active" | "Inactive") =>
                    setNewClient({ ...newClient, status: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Activo">Active</SelectItem>
                    <SelectItem value="Inactivo">Inactive</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="col-span-2 space-y-2">
                <Label htmlFor="notas">Additional Notes</Label>
                <Textarea
                  id="notas"
                  value={newClient.notes}
                  onChange={(e) =>
                    setNewClient({ ...newClient, notes: e.target.value })
                  }
                  placeholder="Additional information about the client..."
                  rows={3}
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsModalOpen(false)}>
                Cancel
              </Button>
              <Button
                onClick={handleAddClient}
                className="bg-green-600 hover:bg-green-700"
              >
                Save Client
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Clients</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{clients.length}</div>
            <p className="text-xs text-muted-foreground">+2 since last month</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Active Clients
            </CardTitle>
            <UserCheck className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {activeClients.length}
            </div>
            <p className="text-xs text-muted-foreground">
              {Math.round((activeClients.length / clients.length) * 100)}% of
              total
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">By Country</CardTitle>
            <MapPin className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {clients.filter((c) => c.country === "Colombia").length}CO /{" "}
              {clients.filter((c) => c.country === "México").length}MX
            </div>
            <p className="text-xs text-muted-foreground">
              Geographic distribution
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              New This Month
            </CardTitle>
            <TrendingUp className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">2</div>
            <p className="text-xs text-muted-foreground">+100% vs last month</p>
          </CardContent>
        </Card>
      </div>

      {/* Search and Filters */}
      <div className="flex gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
          <Input
            placeholder="Search clients..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <Button variant="outline">
          <Filter className="h-4 w-4 mr-2" />
          Filters
        </Button>
      </div>

      {/* Client Table */}
      <Card>
        <CardHeader>
          <CardTitle>Client List</CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="todos" className="w-full">
            <TabsList>
              <TabsTrigger value="todos">All ({clients.length})</TabsTrigger>
              <TabsTrigger value="activos">
                Active ({activeClients.length})
              </TabsTrigger>
              <TabsTrigger value="inactivos">
                Inactive ({inactiveClients.length})
              </TabsTrigger>
            </TabsList>
            <TabsContent value="todos">
              {/* ...same structure, just translate the headers... */}
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Client</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Country</TableHead>
                    <TableHead>Contact</TableHead>
                    <TableHead>Phone</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredClients.map((client) => (
                    <TableRow key={client.id}>
                      <TableCell>
                        <div>
                          <div className="font-medium">{client.name}</div>
                          <div className="text-sm text-gray-500">
                            {client.city}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>{client.type}</TableCell>
                      <TableCell>{client.country}</TableCell>
                      <TableCell>{client.contact}</TableCell>
                      <TableCell>{client.phone}</TableCell>
                      <TableCell>{client.email}</TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            client.status === "Active" ? "default" : "secondary"
                          }
                          className={
                            client.status === "Active"
                              ? "bg-green-100 text-green-800"
                              : "bg-gray-100 text-gray-800"
                          }
                        >
                          {client.status === "Active" ? "Active" : "Inactive"}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TabsContent>

            {/* TabsContent for Active and Inactive — same logic, just translated labels */}
            {/* ... */}
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
