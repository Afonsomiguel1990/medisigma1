"use client";

import { useEffect, useState } from "react";
import * as CookieConsent from "vanilla-cookieconsent";

const postUrl = "https://www.instagram.com/p/DfsK5dyCYl5/";

export function FoodHygieneVideo() {
  const [allowed, setAllowed] = useState(false);

  useEffect(() => {
    const sync = () => setAllowed(CookieConsent.acceptedService("instagram", "marketing"));
    window.addEventListener("cc:onConsent", sync);
    window.addEventListener("cc:onChange", sync);
    sync();
    return () => {
      window.removeEventListener("cc:onConsent", sync);
      window.removeEventListener("cc:onChange", sync);
    };
  }, []);

  function allowInstagram() {
    const services = CookieConsent.getUserPreferences().acceptedServices.marketing || [];
    CookieConsent.acceptService([...new Set([...services, "instagram"])], "marketing");
    setAllowed(CookieConsent.acceptedService("instagram", "marketing"));
  }

  return (
    <figure className="not-prose mx-auto my-8 w-full max-w-[390px]">
      {allowed ? (
        <iframe
          title="Vídeo da Medisigma sobre produtos de limpeza na restauração"
          src={postUrl + "embed/"}
          width="390"
          height="800"
          className="w-full rounded-xl border"
          allow="encrypted-media; fullscreen; picture-in-picture"
          allowFullScreen
        />
      ) : (
        <div className="rounded-xl border bg-slate-50 p-6 text-slate-900">
          <p className="mb-1 text-sm">Vídeo da Medisigma · 1 min</p>
          <p className="mb-4 text-sm">Ao carregar o vídeo, permite que o Instagram utilize cookies.</p>
          <button type="button" onClick={allowInstagram} className="rounded-lg bg-slate-900 px-4 py-3 text-sm font-semibold text-white">
            Permitir Instagram e ver vídeo
          </button>
        </div>
      )}
      <figcaption className="mt-2 flex flex-wrap justify-between gap-3 text-sm">
        <a href={postUrl} className="underline" target="_blank" rel="noopener noreferrer">Ver no Instagram</a>
        <button type="button" className="underline" onClick={() => CookieConsent.showPreferences()}>Gerir cookies</button>
      </figcaption>
    </figure>
  );
}
