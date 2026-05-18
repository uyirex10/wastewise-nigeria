import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { Building2, CalendarDays, ClipboardList, MapPinned, Plus, Repeat2, Trash2, Truck } from "lucide-react";
import { CustomSelect, toOptions } from "../../components/ui/CustomSelect";
import { Skeleton } from "../../components/ui/Skeleton";
import { nigerianStates, serviceAreas, stateOptions } from "../../data/nigeria";
import { api } from "../../services/api";

const naira = new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 });
const wasteTypes = ["Bulk commercial", "Recycling", "Organic", "Household", "Industrial"];
const frequencies = [
  { value: "DAILY", label: "Daily" },
  { value: "WEEKLY", label: "Weekly" },
  { value: "TWICE_WEEKLY", label: "Twice weekly" },
  { value: "MONTHLY", label: "Monthly" }
];
const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

export function BusinessHome() {
  const [data, setData] = useState(null);
  const [locations, setLocations] = useState([]);
  const [locationForm, setLocationForm] = useState(defaultLocation());
  const [scheduleForm, setScheduleForm] = useState(defaultSchedule());
  const [pickupForm, setPickupForm] = useState(defaultPickup());
  const [loading, setLoading] = useState(false);

  const load = () => {
    Promise.all([
      api.get("/business/summary"),
      api.get("/business/locations")
    ])
      .then(([summaryRes, locationRes]) => {
        setData(summaryRes.data);
        setLocations(locationRes.data.locations);
      })
      .catch(() => {
        setData({ summary: {}, schedules: [], recentPickups: [] });
        setLocations([]);
      });
  };

  useEffect(load, []);

  const firstLocationId = locations[0]?.id || "";
  useEffect(() => {
    setScheduleForm((current) => current.businessLocationId ? current : { ...current, businessLocationId: firstLocationId });
    setPickupForm((current) => current.businessLocationId ? current : { ...current, businessLocationId: firstLocationId });
  }, [firstLocationId]);

  const selectedPickupLocation = useMemo(
    () => locations.find((location) => location.id === pickupForm.businessLocationId),
    [locations, pickupForm.businessLocationId]
  );

  if (!data) return <Skeleton className="h-96" />;

  const createLocation = async (event) => {
    event.preventDefault();
    setLoading(true);
    try {
      await api.post("/business/locations", locationForm);
      toast.success("Business location added");
      setLocationForm(defaultLocation());
      load();
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not add location.");
    } finally {
      setLoading(false);
    }
  };

  const createSchedule = async (event) => {
    event.preventDefault();
    if (!scheduleForm.businessLocationId) return toast.error("Add/select a business location first.");
    setLoading(true);
    try {
      await api.post("/business/schedules", scheduleForm);
      toast.success("Recurring schedule created");
      setScheduleForm(defaultSchedule(scheduleForm.businessLocationId));
      load();
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not create schedule.");
    } finally {
      setLoading(false);
    }
  };

  const createBulkPickup = async (event) => {
    event.preventDefault();
    if (!selectedPickupLocation) return toast.error("Choose a business location first.");
    if (!pickupForm.pickupDate) return toast.error("Choose a pickup date.");

    setLoading(true);
    try {
      const scheduledAt = `${pickupForm.pickupDate}T${pickupForm.pickupTime}:00`;
      const quantity = `${pickupForm.quantityCount} ${pickupForm.quantityUnit}`;
      await api.post("/pickups", {
        businessLocationId: selectedPickupLocation.id,
        wasteType: pickupForm.wasteType,
        quantity,
        scheduledAt,
        address: selectedPickupLocation.address,
        state: selectedPickupLocation.state,
        lga: selectedPickupLocation.lga,
        lat: selectedPickupLocation.lat,
        lng: selectedPickupLocation.lng,
        notes: pickupForm.notes || `Business pickup for ${selectedPickupLocation.name}`
      });
      toast.success("Business pickup request created");
      setPickupForm(defaultPickup(selectedPickupLocation.id));
      load();
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not create pickup.");
    } finally {
      setLoading(false);
    }
  };

  const deleteLocation = async (location) => {
    toast((t) => (
      <div className="grid gap-3">
        <p className="font-bold">Delete {location.name}?</p>
        <p className="text-sm text-dark/60">This also removes recurring schedules for this location.</p>
        <div className="flex gap-2">
          <button className="rounded-lg bg-red-600 px-3 py-2 font-bold text-white" onClick={async () => { toast.dismiss(t.id); await api.delete(`/business/locations/${location.id}`); toast.success("Location deleted"); load(); }}>Delete</button>
          <button className="rounded-lg bg-slate-100 px-3 py-2 font-bold" onClick={() => toast.dismiss(t.id)}>Cancel</button>
        </div>
      </div>
    ));
  };

  const toggleSchedule = async (schedule) => {
    await api.put(`/business/schedules/${schedule.id}`, { active: !schedule.active });
    toast.success(schedule.active ? "Schedule paused" : "Schedule activated");
    load();
  };

  const cards = [
    { title: "Locations", value: data.summary.locations || 0, icon: MapPinned, helper: "Business sites and branches" },
    { title: "Active schedules", value: data.summary.activeSchedules || 0, icon: Repeat2, helper: "Recurring pickup plans" },
    { title: "Open pickups", value: data.summary.openPickups || 0, icon: Truck, helper: "Awaiting service completion" },
    { title: "Total paid", value: naira.format(data.summary.totalPaid || 0), icon: ClipboardList, helper: "Confirmed business payments" }
  ];

  return (
    <div className="grid gap-5">
      <div className="rounded-lg bg-dark p-8 text-white">
        <div className="grid gap-6 lg:grid-cols-[1fr_auto] lg:items-center">
          <div>
            <p className="text-sm font-bold uppercase tracking-widest text-secondary">Business operations</p>
            <h2 className="mt-2 font-heading text-4xl font-bold">Multi-location waste management</h2>
            <p className="mt-3 max-w-2xl text-white/70">Manage branches, recurring collections, bulk pickup requests, and service history from one business workspace.</p>
          </div>
          <Building2 size={72} className="text-accent" />
        </div>
      </div>

      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
        {cards.map(({ title, value, icon: Icon, helper }) => (
          <div key={title} className="panel">
            <Icon className="text-primary" />
            <h3 className="mt-4 font-heading text-3xl font-bold">{value}</h3>
            <p className="font-bold text-dark/70">{title}</p>
            <p className="mt-2 text-sm text-dark/55">{helper}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-5 xl:grid-cols-[0.9fr_1.1fr]">
        <form onSubmit={createLocation} className="panel grid gap-4">
          <SectionTitle icon={Plus} title="Add business location" text="Save branches, offices, estates, warehouses, or restaurant outlets." />
          <input className="input" value={locationForm.name} onChange={(e) => setLocationForm({ ...locationForm, name: e.target.value })} placeholder="Location name e.g. Lekki branch" />
          <div className="grid gap-3 md:grid-cols-2">
            <input className="input" value={locationForm.contactPerson} onChange={(e) => setLocationForm({ ...locationForm, contactPerson: e.target.value })} placeholder="Contact person" />
            <input className="input" value={locationForm.contactPhone} onChange={(e) => setLocationForm({ ...locationForm, contactPhone: e.target.value })} placeholder="Contact phone" />
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            <CustomSelect value={locationForm.state} onChange={(state) => {
              const area = serviceAreas[state]?.[0];
              setLocationForm({ ...locationForm, state, lga: area?.name || "", lat: area?.lat, lng: area?.lng });
            }} options={toOptions(stateOptions)} />
            <CustomSelect value={locationForm.lga} onChange={(lga) => {
              const area = serviceAreas[locationForm.state]?.find((item) => item.name === lga);
              setLocationForm({ ...locationForm, lga, lat: area?.lat, lng: area?.lng });
            }} options={toOptions(nigerianStates[locationForm.state] || [])} />
          </div>
          <input className="input" value={locationForm.address} onChange={(e) => setLocationForm({ ...locationForm, address: e.target.value })} placeholder="Full address / landmark" />
          <textarea className="input min-h-24" value={locationForm.notes} onChange={(e) => setLocationForm({ ...locationForm, notes: e.target.value })} placeholder="Access notes, gate instructions, waste area..." />
          <button disabled={loading} className="btn-primary disabled:opacity-60">Save location</button>
        </form>

        <div className="panel">
          <SectionTitle icon={MapPinned} title="Business locations" text="Saved sites can be used for bulk pickups and recurring schedules." />
          <div className="mt-5 grid gap-3">
            {locations.length ? locations.map((location) => (
              <div key={location.id} className="rounded-lg border border-green-900/10 bg-surface p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="font-heading text-2xl font-bold">{location.name}</h3>
                    <p className="text-sm text-dark/60">{location.address}</p>
                    <p className="mt-1 text-sm font-bold text-primary">{location.lga}, {location.state}</p>
                  </div>
                  <button className="rounded-lg border border-red-200 bg-white p-2 text-red-600 hover:bg-red-50" onClick={() => deleteLocation(location)} title="Delete location">
                    <Trash2 size={17} />
                  </button>
                </div>
              </div>
            )) : <Empty title="No locations yet" text="Add your first branch or site to unlock business pickup workflows." />}
          </div>
        </div>
      </div>

      <div className="grid gap-5 xl:grid-cols-2">
        <form onSubmit={createSchedule} className="panel grid gap-4">
          <SectionTitle icon={CalendarDays} title="Recurring schedule" text="Set regular collections for high-volume sites." />
          <CustomSelect value={scheduleForm.businessLocationId} onChange={(businessLocationId) => setScheduleForm({ ...scheduleForm, businessLocationId })} options={locations.map((location) => ({ value: location.id, label: location.name }))} placeholder="Select location" />
          <div className="grid gap-3 md:grid-cols-2">
            <CustomSelect value={scheduleForm.wasteType} onChange={(wasteType) => setScheduleForm({ ...scheduleForm, wasteType })} options={toOptions(wasteTypes)} />
            <input className="input" value={scheduleForm.quantity} onChange={(e) => setScheduleForm({ ...scheduleForm, quantity: e.target.value })} placeholder="e.g. 8 bins" />
            <CustomSelect value={scheduleForm.frequency} onChange={(frequency) => setScheduleForm({ ...scheduleForm, frequency })} options={frequencies} />
            {scheduleForm.frequency === "MONTHLY"
              ? <input className="input" type="number" min="1" max="28" value={scheduleForm.preferredDay} onChange={(e) => setScheduleForm({ ...scheduleForm, preferredDay: e.target.value })} placeholder="Day of month" />
              : <CustomSelect value={scheduleForm.preferredDay} onChange={(preferredDay) => setScheduleForm({ ...scheduleForm, preferredDay })} options={toOptions(days)} />}
            <input className="input font-bold" type="time" value={scheduleForm.preferredTime} onChange={(e) => setScheduleForm({ ...scheduleForm, preferredTime: e.target.value })} />
          </div>
          <button disabled={loading} className="btn-secondary disabled:opacity-60">Create recurring schedule</button>
        </form>

        <form onSubmit={createBulkPickup} className="panel grid gap-4">
          <SectionTitle icon={Truck} title="One-time bulk pickup" text="Create an immediate business pickup from a saved location." />
          <CustomSelect value={pickupForm.businessLocationId} onChange={(businessLocationId) => setPickupForm({ ...pickupForm, businessLocationId })} options={locations.map((location) => ({ value: location.id, label: location.name }))} placeholder="Select location" />
          <div className="grid gap-3 md:grid-cols-2">
            <CustomSelect value={pickupForm.wasteType} onChange={(wasteType) => setPickupForm({ ...pickupForm, wasteType })} options={toOptions(wasteTypes)} />
            <input className="input" value={pickupForm.quantityCount} onChange={(e) => setPickupForm({ ...pickupForm, quantityCount: e.target.value })} type="number" min="1" />
            <CustomSelect value={pickupForm.quantityUnit} onChange={(quantityUnit) => setPickupForm({ ...pickupForm, quantityUnit })} options={toOptions(["bins", "bags", "truckloads"])} />
            <input className="input" type="date" value={pickupForm.pickupDate} onChange={(e) => setPickupForm({ ...pickupForm, pickupDate: e.target.value })} />
            <input className="input" type="time" value={pickupForm.pickupTime} onChange={(e) => setPickupForm({ ...pickupForm, pickupTime: e.target.value })} />
          </div>
          <textarea className="input min-h-24" value={pickupForm.notes} onChange={(e) => setPickupForm({ ...pickupForm, notes: e.target.value })} placeholder="Special handling, loading bay, security access..." />
          <button disabled={loading} className="btn-primary disabled:opacity-60">Create business pickup</button>
        </form>
      </div>

      <div className="grid gap-5 xl:grid-cols-2">
        <div className="panel">
          <SectionTitle icon={Repeat2} title="Active schedules" text="Pause or activate recurring pickup plans." />
          <div className="mt-5 grid gap-3">
            {data.schedules?.length ? data.schedules.map((schedule) => (
              <div key={schedule.id} className="rounded-lg bg-surface p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="font-bold">{schedule.wasteType} - {schedule.quantity}</p>
                    <p className="text-sm text-dark/60">{schedule.businessLocation?.name} - {labelFrequency(schedule.frequency)} at {schedule.preferredTime}</p>
                  </div>
                  <button className={schedule.active ? "btn-primary px-3 py-2" : "btn-secondary px-3 py-2"} onClick={() => toggleSchedule(schedule)}>{schedule.active ? "Pause" : "Activate"}</button>
                </div>
              </div>
            )) : <Empty title="No recurring schedules" text="Create recurring schedules for ongoing business waste operations." />}
          </div>
        </div>

        <div className="panel">
          <SectionTitle icon={ClipboardList} title="Recent business pickups" text="Latest pickup requests created by this business account." />
          <div className="mt-5 grid gap-3">
            {data.recentPickups?.length ? data.recentPickups.map((pickup) => (
              <div key={pickup.id} className="rounded-lg bg-surface p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="font-bold">{pickup.wasteType} - {pickup.quantity}</p>
                    <p className="text-sm text-dark/60">{pickup.businessLocation?.name || pickup.address}</p>
                  </div>
                  <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-bold text-primary">{pickup.status}</span>
                </div>
              </div>
            )) : <Empty title="No business pickups yet" text="One-time and scheduled pickup activity will appear here." />}
          </div>
        </div>
      </div>
    </div>
  );
}

function SectionTitle({ icon: Icon, title, text }) {
  return (
    <div>
      <div className="flex items-center gap-3">
        <div className="grid h-10 w-10 place-items-center rounded-lg bg-primary/10 text-primary"><Icon size={20} /></div>
        <h3 className="font-heading text-2xl font-bold">{title}</h3>
      </div>
      <p className="mt-2 text-sm text-dark/60">{text}</p>
    </div>
  );
}

function Empty({ title, text }) {
  return <div className="rounded-lg border border-dashed border-green-900/20 bg-white p-6 text-center"><p className="font-heading text-2xl font-bold">{title}</p><p className="mt-2 text-dark/60">{text}</p></div>;
}

function defaultLocation() {
  const area = serviceAreas.Lagos[1];
  return {
    name: "",
    contactPerson: "",
    contactPhone: "",
    address: "",
    state: "Lagos",
    lga: area.name,
    lat: area.lat,
    lng: area.lng,
    notes: ""
  };
}

function defaultSchedule(businessLocationId = "") {
  return {
    businessLocationId,
    wasteType: "Bulk commercial",
    quantity: "8 bins",
    frequency: "WEEKLY",
    preferredDay: "Monday",
    preferredTime: "09:00",
    active: true
  };
}

function defaultPickup(businessLocationId = "") {
  return {
    businessLocationId,
    wasteType: "Bulk commercial",
    quantityCount: 6,
    quantityUnit: "bins",
    pickupDate: "",
    pickupTime: "09:00",
    notes: ""
  };
}

function labelFrequency(value) {
  return frequencies.find((item) => item.value === value)?.label || value;
}
