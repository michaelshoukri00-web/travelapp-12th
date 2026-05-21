import { createContext, useContext, useEffect, useState } from "react";

import {
  sampleDestinations,
  sampleExchangeRates,
  samplePackages,
  sampleReviews
} from "../data/sampleData";
import { loadJson, saveJson } from "../lib/localStore";
import { isSupabaseConfigured, supabase } from "../lib/supabase";
import { useAuth } from "./AuthContext";

const TravelContext = createContext(null);

function sortByCreatedAt(items) {
  return [...items].sort((a, b) => String(b.createdAt || "").localeCompare(String(a.createdAt || "")));
}

export function TravelProvider({ children }) {
  const { user } = useAuth();
  const [destinations, setDestinations] = useState(sampleDestinations);
  const [packages, setPackages] = useState(samplePackages);
  const [bookings, setBookings] = useState([]);
  const [itineraryItems, setItineraryItems] = useState([]);
  const [journalEntries, setJournalEntries] = useState([]);
  const [reviews, setReviews] = useState(sampleReviews);
  const [documents, setDocuments] = useState([]);
  const [albums, setAlbums] = useState([]);
  const [reminders, setReminders] = useState([]);
  const [exchangeRates, setExchangeRates] = useState(sampleExchangeRates);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let mounted = true;
    let channel;

    async function hydrate() {
      setLoading(true);

      if (isSupabaseConfigured) {
        const [destinationResult, packageResult, reviewResult] = await Promise.all([
          supabase.from("destinations").select("*").order("name"),
          supabase.from("travel_packages").select("*").order("start_date"),
          supabase.from("reviews").select("*").order("created_at", { ascending: false }).limit(25)
        ]);

        if (mounted && !destinationResult.error && destinationResult.data?.length) {
          setDestinations(destinationResult.data.map(normalizeDestination));
        }
        if (mounted && !packageResult.error && packageResult.data?.length) {
          setPackages(packageResult.data.map(normalizePackage));
        }
        if (mounted && !reviewResult.error) {
          setReviews(reviewResult.data.map(normalizeReview));
        }

        channel = supabase
          .channel("reviews-realtime")
          .on(
            "postgres_changes",
            { event: "INSERT", schema: "public", table: "reviews" },
            (payload) => setReviews((current) => [normalizeReview(payload.new), ...current])
          )
          .subscribe();
      }

      const [localBookings, localItinerary, localJournal, localDocs, localAlbums, localReminders, localRates] =
        await Promise.all([
          loadJson("bookings", []),
          loadJson("itineraryItems", []),
          loadJson("journalEntries", []),
          loadJson("documents", []),
          loadJson("albums", []),
          loadJson("reminders", []),
          loadJson("exchangeRates", sampleExchangeRates)
        ]);

      let remoteUserData = {};

      if (isSupabaseConfigured && user?.id && user.id !== "demo-user") {
        const [bookingResult, itineraryResult, journalResult, documentResult, photoResult, reminderResult] =
          await Promise.all([
            supabase
              .from("bookings")
              .select("*, travel_packages(title, destination_id)")
              .eq("user_id", user.id)
              .order("created_at", { ascending: false }),
            supabase
              .from("itinerary_items")
              .select("*")
              .eq("user_id", user.id)
              .order("day_number", { ascending: true })
              .order("time_slot", { ascending: true }),
            supabase
              .from("journal_entries")
              .select("*")
              .eq("user_id", user.id)
              .order("created_at", { ascending: false }),
            supabase
              .from("travel_documents")
              .select("*")
              .eq("user_id", user.id)
              .order("created_at", { ascending: false }),
            supabase
              .from("trip_photos")
              .select("*")
              .eq("user_id", user.id)
              .order("created_at", { ascending: false }),
            supabase
              .from("travel_reminders")
              .select("*")
              .eq("user_id", user.id)
              .order("fire_at", { ascending: true })
          ]);

        remoteUserData = {
          bookings: bookingResult.error ? undefined : bookingResult.data.map(normalizeBooking),
          itineraryItems: itineraryResult.error ? undefined : itineraryResult.data.map(normalizeItineraryItem),
          journalEntries: journalResult.error ? undefined : journalResult.data.map(normalizeJournalEntry),
          documents: documentResult.error ? undefined : documentResult.data.map(normalizeDocument),
          albums: photoResult.error ? undefined : photoResult.data.map(normalizeTripPhoto),
          reminders: reminderResult.error ? undefined : reminderResult.data.map(normalizeReminder)
        };
      }

      if (mounted) {
        setBookings(remoteUserData.bookings ?? localBookings);
        setItineraryItems(remoteUserData.itineraryItems ?? localItinerary);
        setJournalEntries(remoteUserData.journalEntries ?? localJournal);
        setDocuments(remoteUserData.documents ?? localDocs);
        setAlbums(remoteUserData.albums ?? localAlbums);
        setReminders(remoteUserData.reminders ?? localReminders);
        setExchangeRates(localRates);
        setLoading(false);
      }
    }

    hydrate();

    return () => {
      mounted = false;
      if (channel) {
        supabase.removeChannel(channel);
      }
    };
  }, [user?.id]);

  async function searchDestinations(query) {
    const trimmed = query.trim();
    if (!trimmed) {
      return destinations.slice(0, 5);
    }

    if (isSupabaseConfigured) {
      const { data, error } = await supabase
        .from("destinations")
        .select("*")
        .or(`name.ilike.%${trimmed}%,country.ilike.%${trimmed}%,category.ilike.%${trimmed}%`)
        .limit(8);
      if (!error) {
        return data.map(normalizeDestination);
      }
    }

    const lower = trimmed.toLowerCase();
    return destinations.filter((destination) =>
      [destination.name, destination.country, destination.category].some((value) =>
        String(value).toLowerCase().includes(lower)
      )
    );
  }

  async function createBooking(packageItem) {
    const booking = {
      id: `booking-${Date.now()}`,
      packageId: packageItem.id,
      title: packageItem.title,
      destinationId: packageItem.destinationId,
      status: "confirmed",
      createdAt: new Date().toISOString(),
      total: packageItem.price,
      currency: packageItem.currency
    };

    if (isSupabaseConfigured && user?.id !== "demo-user") {
      const { data, error } = await supabase
        .from("bookings")
        .insert({
          user_id: user.id,
          package_id: packageItem.id,
          status: booking.status,
          total: booking.total,
          currency: booking.currency
        })
        .select()
        .single();
      if (error) {
        throw error;
      }
      booking.id = data.id;
    }

    const nextBookings = [booking, ...bookings];
    setBookings(nextBookings);
    await saveJson("bookings", nextBookings);
    return booking;
  }

  async function saveItineraryItem(item) {
    const nextItem = {
      id: item.id || `itinerary-${Date.now()}`,
      createdAt: item.createdAt || new Date().toISOString(),
      ...item
    };

    if (isSupabaseConfigured && user?.id !== "demo-user") {
      const { data, error } = await supabase
        .from("itinerary_items")
        .insert({
          user_id: user.id,
          destination_id: nextItem.destinationId,
          day_number: Number(nextItem.dayNumber),
          time_slot: nextItem.timeSlot,
          activity: nextItem.activity,
          notes: nextItem.notes
        })
        .select()
        .single();
      if (error) {
        throw error;
      }
      nextItem.id = data.id;
    }

    const next = sortByCreatedAt([nextItem, ...itineraryItems.filter((existing) => existing.id !== nextItem.id)]);
    setItineraryItems(next);
    await saveJson("itineraryItems", next);
    return nextItem;
  }

  async function saveJournalEntry(entry) {
    const nextEntry = {
      id: entry.id || `journal-${Date.now()}`,
      createdAt: entry.createdAt || new Date().toISOString(),
      ...entry
    };

    if (isSupabaseConfigured && user?.id !== "demo-user") {
      const { data, error } = await supabase
        .from("journal_entries")
        .insert({
          user_id: user.id,
          destination_id: nextEntry.destinationId,
          title: nextEntry.title,
          body: nextEntry.body,
          latitude: nextEntry.latitude,
          longitude: nextEntry.longitude,
          photo_url: nextEntry.photoUrl,
          storage_path: nextEntry.storagePath,
          image_data: nextEntry.imageData || null,
          image_mime_type: nextEntry.imageMimeType || null,
          image_size: nextEntry.imageData ? Math.ceil((nextEntry.imageData.length * 3) / 4) : null
        })
        .select()
        .single();
      if (error) {
        throw error;
      }
      nextEntry.id = data.id;
    }

    const next = sortByCreatedAt([nextEntry, ...journalEntries]);
    setJournalEntries(next);
    await saveJson("journalEntries", next);
    return nextEntry;
  }

  async function saveReview(review) {
    const nextReview = {
      id: review.id || `review-${Date.now()}`,
      authorName: user?.email || "Traveler",
      createdAt: new Date().toISOString(),
      ...review
    };

    if (isSupabaseConfigured && user?.id !== "demo-user") {
      const { data, error } = await supabase
        .from("reviews")
        .insert({
          user_id: user.id,
          destination_id: nextReview.destinationId,
          rating: Number(nextReview.rating),
          body: nextReview.body,
          author_name: nextReview.authorName
        })
        .select()
        .single();
      if (error) {
        throw error;
      }
      nextReview.id = data.id;
    }

    const next = [nextReview, ...reviews];
    setReviews(next);
    return nextReview;
  }

  async function saveDocument(document) {
    const nextDocument = {
      id: document.id || `document-${Date.now()}`,
      createdAt: document.createdAt || new Date().toISOString(),
      ...document
    };

    if (isSupabaseConfigured && user?.id !== "demo-user") {
      const { data, error } = await supabase
        .from("travel_documents")
        .insert({
          user_id: user.id,
          category: nextDocument.category,
          name: nextDocument.name,
          size: nextDocument.size,
          storage_path: nextDocument.storagePath,
          public_url: nextDocument.publicUrl
        })
        .select()
        .single();
      if (error) {
        throw error;
      }
      nextDocument.id = data.id;
      nextDocument.createdAt = data.created_at;
    }

    const next = [nextDocument, ...documents];
    setDocuments(next);
    await saveJson("documents", next);
    return nextDocument;
  }

  async function saveAlbumPhoto(photo) {
    const nextPhoto = {
      id: photo.id || `photo-${Date.now()}`,
      createdAt: photo.createdAt || new Date().toISOString(),
      ...photo
    };

    if (isSupabaseConfigured && user?.id !== "demo-user") {
      const { data, error } = await supabase
        .from("trip_photos")
        .insert({
          user_id: user.id,
          album_name: nextPhoto.albumName,
          storage_path: nextPhoto.storagePath,
          photo_url: nextPhoto.photoUrl,
          image_data: nextPhoto.imageData || null,
          image_mime_type: nextPhoto.imageMimeType || null,
          image_size: nextPhoto.imageData ? Math.ceil((nextPhoto.imageData.length * 3) / 4) : null
        })
        .select()
        .single();
      if (error) {
        throw error;
      }
      nextPhoto.id = data.id;
      nextPhoto.createdAt = data.created_at;
    }

    const next = [nextPhoto, ...albums];
    setAlbums(next);
    await saveJson("albums", next);
    return nextPhoto;
  }

  async function saveReminder(reminder) {
    const nextReminder = {
      id: reminder.id || `reminder-${Date.now()}`,
      createdAt: reminder.createdAt || new Date().toISOString(),
      ...reminder
    };

    if (isSupabaseConfigured && user?.id !== "demo-user") {
      const { data, error } = await supabase
        .from("travel_reminders")
        .insert({
          user_id: user.id,
          notification_identifier: nextReminder.identifier,
          title: nextReminder.title,
          body: nextReminder.body,
          fire_at: nextReminder.fireAt
        })
        .select()
        .single();
      if (error) {
        throw error;
      }
      nextReminder.id = data.id;
      nextReminder.createdAt = data.created_at;
    }

    const next = [nextReminder, ...reminders];
    setReminders(next);
    await saveJson("reminders", next);
    return nextReminder;
  }

  async function updateExchangeRates(rates) {
    setExchangeRates(rates);
    await saveJson("exchangeRates", rates);
  }

  const value = {
    loading,
    destinations,
    packages,
    bookings,
    itineraryItems,
    journalEntries,
    reviews,
    documents,
    albums,
    reminders,
    exchangeRates,
    searchDestinations,
    createBooking,
    saveItineraryItem,
    saveJournalEntry,
    saveReview,
    saveDocument,
    saveAlbumPhoto,
    saveReminder,
    updateExchangeRates
  };

  return <TravelContext.Provider value={value}>{children}</TravelContext.Provider>;
}

function normalizeDestination(row) {
  const imageUri = getImageDataUri(row.image_data, row.image_mime_type);
  return {
    id: row.id,
    name: row.name,
    country: row.country,
    category: row.category,
    latitude: Number(row.latitude),
    longitude: Number(row.longitude),
    currency: row.currency,
    basePrice: row.base_price ?? row.basePrice,
    description: row.description,
    imageUrl: imageUri || row.image_url || row.imageUrl,
    imageData: row.image_data,
    imageMimeType: row.image_mime_type,
    imageSize: row.image_size,
    emergencyNumber: row.emergency_number ?? row.emergencyNumber,
    attractions: row.attractions || [],
    hotels: row.hotels || []
  };
}

function normalizePackage(row) {
  return {
    id: row.id,
    destinationId: row.destination_id ?? row.destinationId,
    title: row.title,
    type: row.type,
    nights: row.nights,
    price: row.price,
    currency: row.currency,
    hotel: row.hotel,
    flightCode: row.flight_code ?? row.flightCode,
    startDate: row.start_date ?? row.startDate
  };
}

function normalizeReview(row) {
  return {
    id: row.id,
    destinationId: row.destination_id ?? row.destinationId,
    rating: row.rating,
    body: row.body,
    authorName: row.author_name ?? row.authorName ?? "Traveler",
    createdAt: row.created_at ?? row.createdAt
  };
}

function normalizeBooking(row) {
  return {
    id: row.id,
    packageId: row.package_id,
    title: row.travel_packages?.title || row.package_id,
    destinationId: row.travel_packages?.destination_id,
    status: row.status,
    createdAt: row.created_at,
    total: row.total,
    currency: row.currency
  };
}

function normalizeItineraryItem(row) {
  return {
    id: row.id,
    destinationId: row.destination_id,
    dayNumber: row.day_number,
    timeSlot: row.time_slot,
    activity: row.activity,
    notes: row.notes,
    createdAt: row.created_at
  };
}

function normalizeJournalEntry(row) {
  const imageUri = getImageDataUri(row.image_data, row.image_mime_type);
  return {
    id: row.id,
    destinationId: row.destination_id,
    title: row.title,
    body: row.body,
    latitude: row.latitude,
    longitude: row.longitude,
    photoUrl: row.photo_url,
    storagePath: row.storage_path,
    imageData: row.image_data,
    imageMimeType: row.image_mime_type,
    imageSize: row.image_size,
    imageUri,
    createdAt: row.created_at
  };
}

function normalizeDocument(row) {
  return {
    id: row.id,
    category: row.category,
    name: row.name,
    size: row.size,
    storagePath: row.storage_path,
    publicUrl: row.public_url,
    createdAt: row.created_at
  };
}

function normalizeTripPhoto(row) {
  const imageUri = getImageDataUri(row.image_data, row.image_mime_type);
  return {
    id: row.id,
    albumName: row.album_name,
    storagePath: row.storage_path,
    photoUrl: row.photo_url,
    imageData: row.image_data,
    imageMimeType: row.image_mime_type,
    imageSize: row.image_size,
    imageUri,
    createdAt: row.created_at
  };
}

function normalizeReminder(row) {
  return {
    id: row.id,
    identifier: row.notification_identifier,
    title: row.title,
    body: row.body,
    fireAt: row.fire_at,
    createdAt: row.created_at
  };
}

export function useTravel() {
  const value = useContext(TravelContext);
  if (!value) {
    throw new Error("useTravel must be used inside TravelProvider");
  }
  return value;
}

function getImageDataUri(imageData, mimeType = "image/jpeg") {
  if (!imageData) {
    return "";
  }
  if (String(imageData).startsWith("data:")) {
    return imageData;
  }
  return `data:${mimeType || "image/jpeg"};base64,${imageData}`;
}
