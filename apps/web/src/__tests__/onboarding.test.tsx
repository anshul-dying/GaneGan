import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import React from 'react';
import { StepLanguages } from '../components/onboarding/StepLanguages';
import { StepArtists } from '../components/onboarding/StepArtists';
import { StepGenres } from '../components/onboarding/StepGenres';
import { StepTuner } from '../components/onboarding/StepTuner';

// Dummy animation / card variants for mock testing
const cardVariants = {
  initial: { opacity: 0 },
  animate: { opacity: 1 }
};

describe('StepLanguages', () => {
  const mockLanguages = [
    { id: 'english', name: 'English', native: 'English-Native', category: 'Popular' },
    { id: 'hindi', name: 'Hindi', native: 'हिन्दी', category: 'Popular' },
    { id: 'spanish', name: 'Spanish', native: 'Español', category: 'Global' }
  ];

  it('renders languages list correctly', () => {
    const toggleLanguage = vi.fn();
    render(
      <StepLanguages
        filteredLanguages={mockLanguages}
        selectedLangs={['english']}
        langSearch=""
        setLangSearch={vi.fn()}
        toggleLanguage={toggleLanguage}
        cardVariants={cardVariants}
      />
    );

    expect(screen.getByText('English')).toBeInTheDocument();
    expect(screen.getByText('हिन्दी')).toBeInTheDocument();
    expect(screen.getByText('Español')).toBeInTheDocument();
  });

  it('calls toggleLanguage on click', () => {
    const toggleLanguage = vi.fn();
    render(
      <StepLanguages
        filteredLanguages={mockLanguages}
        selectedLangs={[]}
        langSearch=""
        setLangSearch={vi.fn()}
        toggleLanguage={toggleLanguage}
        cardVariants={cardVariants}
      />
    );

    fireEvent.click(screen.getByText('हिन्दी'));
    expect(toggleLanguage).toHaveBeenCalledWith('hindi');
  });
});

describe('StepArtists', () => {
  const mockArtists = [
    { name: 'Arijit Singh', avatar: 'arijit.jpg', category: 'Trending' },
    { name: 'The Weeknd', avatar: 'weeknd.jpg', category: 'Trending' }
  ];

  it('renders artists correctly', () => {
    const toggleArtist = vi.fn();
    render(
      <StepArtists
        processedArtists={mockArtists}
        selectedArtists={['The Weeknd']}
        artistSearch=""
        setArtistSearch={vi.fn()}
        activeArtistCategory="Trending"
        setActiveArtistCategory={vi.fn()}
        toggleArtist={toggleArtist}
      />
    );

    expect(screen.getByText('Arijit Singh')).toBeInTheDocument();
    expect(screen.getByText('The Weeknd')).toBeInTheDocument();
  });

  it('calls toggleArtist when artist item is clicked', () => {
    const toggleArtist = vi.fn();
    render(
      <StepArtists
        processedArtists={mockArtists}
        selectedArtists={[]}
        artistSearch=""
        setArtistSearch={vi.fn()}
        activeArtistCategory="Trending"
        setActiveArtistCategory={vi.fn()}
        toggleArtist={toggleArtist}
      />
    );

    fireEvent.click(screen.getByText('Arijit Singh'));
    expect(toggleArtist).toHaveBeenCalledWith('Arijit Singh', undefined);
  });
});

describe('StepGenres', () => {
  const mockMeta = {
    genres: [
      { id: 'pop', name: 'Pop', gradient: 'from-pink-500 to-purple-500' },
      { id: 'rock', name: 'Rock', gradient: 'from-red-500 to-black' }
    ],
    moods: [
      { id: 'chill', name: 'Chill' },
      { id: 'focus', name: 'Focus' }
    ]
  };

  it('renders genres and moods correctly', () => {
    render(
      <StepGenres
        meta={mockMeta}
        selectedGenres={['pop']}
        selectedMoods={[]}
        toggleGenre={vi.fn()}
        toggleMood={vi.fn()}
      />
    );

    expect(screen.getAllByText('Pop')[0]).toBeInTheDocument();
    expect(screen.getByText('Rock')).toBeInTheDocument();
    expect(screen.getByText('Chill')).toBeInTheDocument();
    expect(screen.getByText('Focus')).toBeInTheDocument();
  });

  it('allows toggling genres and moods', () => {
    const toggleGenre = vi.fn();
    const toggleMood = vi.fn();
    render(
      <StepGenres
        meta={mockMeta}
        selectedGenres={[]}
        selectedMoods={[]}
        toggleGenre={toggleGenre}
        toggleMood={toggleMood}
      />
    );

    fireEvent.click(screen.getByText('Pop'));
    expect(toggleGenre).toHaveBeenCalledWith('pop');

    fireEvent.click(screen.getByText('Focus'));
    expect(toggleMood).toHaveBeenCalledWith('focus');
  });
});

describe('StepTuner', () => {
  it('renders tuner options, format list, explicit sliders and quality selectors', () => {
    const toggleFormat = vi.fn();
    const toggleDecade = vi.fn();
    const setDiscoveryLevel = vi.fn();
    const setAllowExplicit = vi.fn();
    const setAudioQuality = vi.fn();

    render(
      <StepTuner
        selectedFormats={['songs']}
        toggleFormat={toggleFormat}
        selectedDecades={['2010s']}
        toggleDecade={toggleDecade}
        discoveryLevel={2}
        setDiscoveryLevel={setDiscoveryLevel}
        allowExplicit={true}
        setAllowExplicit={setAllowExplicit}
        audioQuality="high"
        setAudioQuality={setAudioQuality}
      />
    );

    // Verify Preferred Layout Rendered
    expect(screen.getByText('Individual Tracks')).toBeInTheDocument();
    expect(screen.getByText('Curated Playlists')).toBeInTheDocument();

    // Verify Decades Rendered
    expect(screen.getByText('2010s')).toBeInTheDocument();
    expect(screen.getByText('2020s')).toBeInTheDocument();

    // Verify Discovery Tone Text
    expect(screen.getByText('Discovery Tone')).toBeInTheDocument();
    expect(screen.getByText('Balanced Mix')).toBeInTheDocument();

    // Click formats/decades and verify callbacks
    fireEvent.click(screen.getByText('Curated Playlists'));
    expect(toggleFormat).toHaveBeenCalledWith('playlists');

    fireEvent.click(screen.getByText('2020s'));
    expect(toggleDecade).toHaveBeenCalledWith('2020s');

    // Click explicit panel
    fireEvent.click(screen.getByText('Explicit Content'));
    expect(setAllowExplicit).toHaveBeenCalledWith(false);

    // Click quality tier saver button
    fireEvent.click(screen.getByText('Saver'));
    expect(setAudioQuality).toHaveBeenCalledWith('saver');
  });
});
