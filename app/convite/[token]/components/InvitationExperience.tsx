
"use client";

import { useState } from "react";

import InvitationOpening from "./InvitationOpening";
import InvitationCover from "./InvitationCover";
import CoupleStory from "./CoupleStory";
import WeddingProgram from "./WeddingProgram";
import WeddingLocations from "./WeddingLocations";
import GiftRegistry from "./GiftRegistry";

import RSVPPage from "../rsvp-client";

interface Guest {
  fullName: string;
  allowedSeats: number;
}

interface Wedding {
  partnerOne: string;
  partnerTwo: string;
  mainMessage: string | null;
  bibleVerse: string | null;
  bibleReference: string | null;
  coverImage: string | null;
  musicUrl: string | null;
}

interface WeddingEvent {
  id: string;
  title: string;
  description: string | null;
  event_date: string;
  location: string | null;
}

interface WeddingLocation {
  id: string;
  name: string;
  address: string;
  latitude: number | null;
  longitude: number | null;
  type: "ceremony" | "reception";
}

interface Gift {
  id: string;
  name: string;
  description: string | null;
  image_url: string | null;
  price: number | null;
  status: "available" | "reserved";
}

interface InvitationExperienceProps {
  token: string;
  guest: Guest;
  wedding: Wedding;
  events: WeddingEvent[];
  locations: WeddingLocation[];
  gifts: Gift[];
}

export default function InvitationExperience({
  token,
  guest,
  wedding,
  events,
  locations,
  gifts,
}: InvitationExperienceProps) {
  const [isInvitationOpen, setIsInvitationOpen] = useState(false);

  const openInvitation = () => {
    setIsInvitationOpen(true);

    setTimeout(() => {
      document
        .getElementById("invitation-cover")
        ?.scrollIntoView({ behavior: "smooth" });
    }, 100);
  };

  return (
    <main className="min-h-screen overflow-hidden bg-[#F7F2EC]">
      {!isInvitationOpen ? (
        <InvitationOpening
          guestName={guest.fullName}
          coupleNames={`${wedding.partnerOne} & ${wedding.partnerTwo}`}
          onOpen={openInvitation}
        />
      ) : (
        <>
          <section id="invitation-cover">
            <InvitationCover
              partnerOne={wedding.partnerOne}
              partnerTwo={wedding.partnerTwo}
              coverImage={wedding.coverImage}
              onContinue={() => {
                document
                  .getElementById("couple-story")
                  ?.scrollIntoView({ behavior: "smooth" });
              }}
            />
          </section>

          <section id="couple-story">
            <CoupleStory
              partnerOne={wedding.partnerOne}
              partnerTwo={wedding.partnerTwo}
              mainMessage={wedding.mainMessage}
              bibleVerse={wedding.bibleVerse}
              bibleReference={wedding.bibleReference}
            />
          </section>

          <section id="wedding-program">
            <WeddingProgram events={events} />
          </section>

          <section id="wedding-locations">
            <WeddingLocations locations={locations} />
          </section>

          <section id="gift-registry">
            <GiftRegistry gifts={gifts} />
          </section>

          <section id="rsvp">
            <RSVPPage token={token} />
          </section>

          <footer className="bg-[#424F3D] px-6 py-10 text-center text-[#F7F2EC]">
            <p className="font-serif text-2xl">
              {wedding.partnerOne} & {wedding.partnerTwo}
            </p>
            <p className="mt-3 text-sm opacity-80">
              Obrigado por fazer parte deste momento especial.
            </p>
          </footer>
        </>
      )}
    </main>
  );
}
