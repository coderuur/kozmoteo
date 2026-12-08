'use client';

import React, { useState } from 'react';
import { playTone, playCosmicChime } from '../lib/audio';

interface ZodiacSignProfile {
  name: string;
  dates: string;
  element: string;
  philosopher: string;
  school: string;
  insight: string;
  shadow: string;
}

const ZODIAC_PROFILES: ZodiacSignProfile[] = [
  {
    name: 'Koç',
    dates: '21 Mart – 19 Nisan',
    element: 'Ateş',
    philosopher: 'Friedrich Nietzsche',
    school: 'Yaşam İradesi ve Cesaret',
    insight: 'Başlangıçların ateşiyle yürüyen, beklemek yerine kendi yolunu yaran öncü bir mizaç taşıyorsun. Doğru bildiğinde kuralları sorgulamaktan çekinmezsin.',
    shadow: 'Acelecilik bazen durup dinlemenin getireceği derin sezgiyi gölgeleyebilir.'
  },
  {
    name: 'Boğa',
    dates: '20 Nisan – 20 Mayıs',
    element: 'Toprak',
    philosopher: 'Epiküros',
    school: 'Bahçe Felsefesi ve Sade Huzur',
    insight: 'Sahte telaşlardan uzak, somut dünyaya ve duyuların hakikatine güvenen köklü bir dinginliğin var. Sadakat ve huzur senin temel ölçütün.',
    shadow: 'Alıştığın güvenli limanlardan çıkma direnci yeni hakikatleri geciktirebilir.'
  },
  {
    name: 'İkizler',
    dates: '21 Mayıs – 20 Haziran',
    element: 'Hava',
    philosopher: 'Michel de Montaigne',
    school: 'Şüphe ve Çok Yönlü Merak',
    insight: 'Tek bir kalıba sığmayan, her fikrin karşıtını da aynı merakla tartabilen hareketli bir zihne sahipsin. Sorular senin oyun alanın.',
    shadow: 'Her olasılığa dağılmak bazen tek bir merkezde derinleşmeyi zorlaştırabilir.'
  },
  {
    name: 'Yengeç',
    dates: '21 Haziran – 22 Temmuz',
    element: 'Su',
    philosopher: 'Mevlana Celaleddin Rumi',
    school: 'Gönül Sezgisi ve Aidiyet',
    insight: 'İnsan ruhunun ince titreşimlerini ve hafızanın ağırlığını kalbiyle okuyan derin bir sezgi taşıyorsun. Sevgi ve merhamet senin pusulan.',
    shadow: 'Geçmiş hatıralara fazlaca tutunmak bugünün akışını ağırlaştırabilir.'
  },
  {
    name: 'Aslan',
    dates: '23 Temmuz – 22 Ağustos',
    element: 'Ateş',
    philosopher: 'Aristoteles',
    school: 'Yüce Gönüllülük ve Erdem',
    insight: 'Varlığınla sahneyi dolduran, cömertliği ve onuru merkeze koyan parlak bir özgüvene sahipsin. Anlamı büyük ideallerde ararsın.',
    shadow: 'Onay görme arzusu bazen içindeki sessiz ve sade sesi bastırabilir.'
  },
  {
    name: 'Başak',
    dates: '23 Ağustos – 22 Eylül',
    element: 'Toprak',
    philosopher: 'René Descartes',
    school: 'Yöntemli Analiz ve Berraklık',
    insight: 'Karmaşayı parçalara ayırıp özü bulan, tutarlılığa ve ince işçiliğe değer veren keskin bir aklın var. Boş sözlerden çok netliği seversin.',
    shadow: 'Kusursuzluğu ararken hayatın kendiliğinden gelen doğallığına haksızlık edebilirsin.'
  },
  {
    name: 'Terazi',
    dates: '23 Eylül – 22 Ekim',
    element: 'Hava',
    philosopher: 'Konfüçyüs',
    school: 'Harmoni ve Adil Denge',
    insight: 'Zıt kutuplar arasında zarif köprüler kuran, adalet ve estetiği aynı terazide tartan bir mizacın var. Kaba çatışmalardan hoşlanmazsın.',
    shadow: 'Herkesi kırmama çabası bazen kendi kesin kararını ertelemene yol açabilir.'
  },
  {
    name: 'Akrep',
    dates: '23 Ekim – 21 Kasım',
    element: 'Su',
    philosopher: 'Arthur Schopenhauer',
    school: 'Derinlik Psikolojisi ve Yüzleşme',
    insight: 'Yüzeysel maskelerin ardını kolayca gören, hayatın karanlık ve gizli yanlarıyla yüzleşmekten korkmayan yoğun bir sezgisi var.',
    shadow: 'Her şeyin altında gizli bir niyet aramak ruhunu gereksiz yere yorabilir.'
  },
  {
    name: 'Yay',
    dates: '22 Kasım – 21 Aralık',
    element: 'Ateş',
    philosopher: 'Carl Sagan',
    school: 'Kozmik Ufuk ve Bilgelik Arayışı',
    insight: 'Sınırların ötesini merak eden, farklı kültürlerde ve gökyüzünde aynı büyük anlamı arayan özgür ruhlu bir felsefi gezginsin.',
    shadow: 'Büyük resme bakarken önündeki küçük ama kıymetli detayları atlayabilirsin.'
  },
  {
    name: 'Oğlak',
    dates: '22 Aralık – 19 Ocak',
    element: 'Toprak',
    philosopher: 'Marcus Aurelius',
    school: 'Stoacı İrade ve Sorumluluk',
    insight: 'Zorluklar karşısında şikayet etmek yerine omurgasını dik tutan, zamana ve sabra güvenen sarsılmaz bir iç disipline sahipsin.',
    shadow: 'Her yükü tek başına omuzlama alışkanlığı içsel yumuşaklığını gizleyebilir.'
  },
  {
    name: 'Kova',
    dates: '20 Ocak – 18 Şubat',
    element: 'Hava',
    philosopher: 'Baruch Spinoza',
    school: 'Özgür Akıl ve Evrensel Bakış',
    insight: 'Sürü psikolojisinin dışında düşünebilen, kalıplaşmış tabulara mesafeli durup geleceği ve ortak insanlığı hayal eden özgün bir zihnin var.',
    shadow: 'Duygulardan fazla soyutlanmak yakın bağlarda soğukluk hissi yaratabilir.'
  },
  {
    name: 'Balık',
    dates: '19 Şubat – 20 Mart',
    element: 'Su',
    philosopher: 'Laozi',
    school: 'Mistik Akış ve Bütünlük',
    insight: 'Katı duvarları eriten, rüyalarla ve evrensel empatiyle beslenen sınırsız bir hayal gücüne sahipsin. Görünmeyenin dilini anlarsın.',
    shadow: 'Başkalarının acılarını gereğinden fazla üstlenmek kendi sınırlarını bulanıklaştırabilir.'
  }
];

interface ZodiacPhilosophyModalProps {
  soundEnabled: boolean;
  onClose: () => void;
  onStartBlendTest: (signName: string) => void;
}

export const ZodiacPhilosophyModal: React.FC<ZodiacPhilosophyModalProps> = ({
  soundEnabled,
  onClose,
  onStartBlendTest
}) => {
  const [selectedSign, setSelectedSign] = useState<ZodiacSignProfile | null>(null);

  const handleSelect = (sign: ZodiacSignProfile) => {
    setSelectedSign(sign);
    playCosmicChime(soundEnabled);
  };

  return (
    <div style={{
      position: 'fixed',
      inset: 0,
      backgroundColor: 'rgba(5, 5, 8, 0.88)',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      zIndex: 99999,
      padding: '16px',
      boxSizing: 'border-box'
    }}>
      <div style={{
        width: '100%',
        maxWidth: '640px',
        maxHeight: '90vh',
        overflowY: 'auto',
        backgroundColor: '#0d0d12',
        border: '1px solid rgba(212, 175, 55, 0.45)',
        borderRadius: '16px',
        padding: '26px 22px',
        boxShadow: '0 25px 60px rgba(0, 0, 0, 0.85)',
        position: 'relative',
        boxSizing: 'border-box'
      }}>
        <button
          type="button"
          onClick={() => {
            playTone(420, 'sine', 0.15, soundEnabled);
            onClose();
          }}
          aria-label="Kapat"
          style={{
            position: 'absolute',
            top: '16px',
            right: '18px',
            background: 'transparent',
            border: 'none',
            color: '#94a3b8',
            fontSize: '20px',
            cursor: 'pointer',
            padding: '4px 8px',
            lineHeight: 1
          }}
        >
          ✕
        </button>

        <div style={{ textAlign: 'center', marginBottom: '20px' }}>
          <span style={{ fontSize: '11px', color: '#D4AF37', letterSpacing: '2.5px', textTransform: 'uppercase', fontWeight: 600 }}>
            ✦ FELSEFİ BURÇ MİZAÇ OKUMASI
          </span>
          <h3 className="kozmo-serif" style={{ color: '#FFE699', fontSize: '24px', margin: '6px 0 4px 0', fontWeight: 500 }}>
            Burcunun Düşünce Mizacı
          </h3>
          <p style={{ color: '#94a3b8', fontSize: '12.5px', margin: 0, lineHeight: 1.5 }}>
            Klasik fal cümleleri yerine burcunun temsil ettiği kadim mizacı ve filozof eşleşmesini gör.
          </p>
        </div>

        {/* 12 Burç Seçim Izgarası */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(min(130px, 100%), 1fr))',
          gap: '8px',
          marginBottom: '20px'
        }}>
          {ZODIAC_PROFILES.map((sign) => {
            const isSelected = selectedSign?.name === sign.name;
            return (
              <button
                key={sign.name}
                type="button"
                onClick={() => handleSelect(sign)}
                style={{
                  padding: '10px 10px',
                  borderRadius: '10px',
                  border: isSelected ? '1.5px solid #D4AF37' : '1px solid rgba(255, 255, 255, 0.08)',
                  backgroundColor: isSelected ? 'rgba(212, 175, 55, 0.14)' : 'rgba(255, 255, 255, 0.025)',
                  color: isSelected ? '#FFE699' : '#e2e8f0',
                  cursor: 'pointer',
                  textAlign: 'left'
                }}
              >
                <div style={{ fontSize: '13.5px', fontWeight: 600 }}>{sign.name}</div>
                <div style={{ fontSize: '10.5px', color: '#94a3b8', marginTop: '2px' }}>{sign.element} · {sign.dates.split('–')[0].trim()}</div>
              </button>
            );
          })}
        </div>

        {/* Seçili Burç Yorumu + İnancınla Harmanla CTA */}
        {selectedSign && (
          <div style={{
            backgroundColor: 'rgba(255, 255, 255, 0.03)',
            border: '1px solid rgba(212, 175, 55, 0.35)',
            borderRadius: '14px',
            padding: '18px'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginBottom: '10px' }}>
              <h4 className="kozmo-serif" style={{ color: '#FFE699', fontSize: '21px', margin: 0 }}>
                {selectedSign.name} · {selectedSign.school}
              </h4>
              <span style={{ fontSize: '11px', color: '#D4AF37', border: '1px solid rgba(212, 175, 55, 0.35)', padding: '3px 10px', borderRadius: '999px' }}>
                Eşleşen Düşünür: {selectedSign.philosopher}
              </span>
            </div>

            <p style={{ color: '#e2e8f0', fontSize: '13.5px', lineHeight: 1.65, margin: '0 0 10px 0' }}>
              {selectedSign.insight}
            </p>
            <p style={{ color: '#94a3b8', fontSize: '12px', lineHeight: 1.5, margin: '0 0 18px 0', fontStyle: 'italic' }}>
              Gölge Tarafı: {selectedSign.shadow}
            </p>

            {/* Çekici Dönüşüm Köprüsü */}
            <div style={{
              backgroundColor: 'rgba(212, 175, 55, 0.08)',
              border: '1px solid rgba(212, 175, 55, 0.3)',
              borderRadius: '12px',
              padding: '14px',
              textAlign: 'center'
            }}>
              <p style={{ color: '#FFE699', fontSize: '12.5px', lineHeight: 1.5, margin: '0 0 12px 0' }}>
                {selectedSign.name} mizacını gördün. Şimdi kendi inanç ve dünya görüşünü de öğrenip bu ikisini harmanlamak ister misin?
              </p>
              <button
                type="button"
                onClick={() => {
                  playTone(580, 'triangle', 0.25, soundEnabled);
                  onStartBlendTest(selectedSign.name);
                  onClose();
                }}
                style={{
                  width: '100%',
                  padding: '12px 16px',
                  background: 'linear-gradient(135deg, #FFE699 0%, #D4AF37 100%)',
                  border: 'none',
                  borderRadius: '999px',
                  color: '#07060c',
                  fontWeight: 700,
                  fontSize: '13px',
                  cursor: 'pointer'
                }}
              >
                Burcunun Mizacını Kendi İnancınla Harmanla · 12 Soruluk Hızlı Keşif →
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
