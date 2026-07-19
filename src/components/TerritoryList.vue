<script setup>
/**
 * @fileoverview Vue component that displays a searchable, alphabetical list of territories.
 */
  import { territoriesSet } from '../store/territory_data';
  import { visitedTerritories } from '../store/visited_territory_data';
  import { computed, ref, watch } from 'vue';
  import { vIntersectionObserver } from '@vueuse/components';
  import SearchBar from './SearchBar.vue';
  import AlphabetMenu from './AlphabetMenu.vue';

  /**
   * Toggles the visited status of a territory.
   *
   * @param {string} territoryCode - The unique code of the territory.
   */
  const toggleVisitedTerritory = (territoryCode) => {
    const visitedState = visitedTerritories[territoryCode];
    visitedTerritories[territoryCode] = !visitedState;
  };

  const searchValue = ref('');
  const filteredTerritories = ref(territoriesSet);
  watch(searchValue, async (newSearchValue) => {
    if (!newSearchValue) {
      filteredTerritories.value = territoriesSet;
      return;
    }
    filteredTerritories.value = new Set(Array.from(territoriesSet).filter(
      (t) => t.name.toLowerCase().includes(searchValue.value.toLowerCase())));
  });

  /**
   * Computed property that filters and organizes territories by their starting letter.
   *
   * @returns {Array<{ territory: Object, letter: string, isNewLetter: boolean }>} The organized list of territories.
   */
  const territoriesWithLetters = computed(() => {
    const result = [];
    let lastRenderedLetter = '';
    for (const territory of territoriesSet) {
      if (filteredTerritories.value.has(territory)) {
        const letter = territory.name[0].toUpperCase();
        const isNewLetter = letter !== lastRenderedLetter;
        if (isNewLetter) {
          lastRenderedLetter = letter;
        }
        result.push({
          territory,
          letter,
          isNewLetter
        });
      }
    }
    return result;
  });

  const currentInViewLetters = new Set();
  let currentInViewLetter = ref('A');

  /**
   * Processes intersection observer events to update the currently viewed letter.
   *
   * @param {Array<IntersectionObserverEntry>} entries - The intersection observer entries.
   */
  const onLetterScroll = ([entry] /* : IntersectionObserverEntry[] */) => {
    const letter = entry?.target?.id;
    if (!letter) return;
    if (entry?.isIntersecting) {
      currentInViewLetters.add(letter);
    } else {
      currentInViewLetters.delete(letter);
    }

    if (currentInViewLetters.size > 0) {
      const sortedLetters = Array.from(currentInViewLetters).toSorted();
      const newCurrentLetter = sortedLetters[0];
      if (currentInViewLetter?.value !== newCurrentLetter) {
        currentInViewLetter.value = newCurrentLetter;
      }
    }
  };
</script>

<template>
  <section class="territory-list">
    <SearchBar v-model:searchValue="searchValue" />
    <AlphabetMenu v-model:currentInViewLetter="currentInViewLetter" />
    <template
      v-for="item of territoriesWithLetters"
      :key="item.territory.id">
        <template v-if="item.isNewLetter">
          <h2
            :id="item.letter"
            v-intersection-observer="onLetterScroll"
            class="territory-heading"
            >
            {{ item.letter }}
          </h2>
        </template>
        <div
          class="territory"
          @click="toggleVisitedTerritory(item.territory.code)">
          <span class="territory-name">{{ item.territory.name }}</span>
          <span
            v-if="visitedTerritories[item.territory.code]"
            class="territory-visited-status visited"
            >Visited</span
          >
          <span
            v-else
            class="territory-visited-status not-visited"
            >Not Visited</span
          >
        </div>
    </template>
  </section>
</template>

<style scoped>
  .territory-list {
    display: table;
    margin-top: 3rem;
    margin-left: 3rem;
    margin: 3rem auto;
  }

  .territory {
    cursor: pointer;
    display: table-row;
  }

  .territory:nth-child(odd) {
    background-color: var(--color-dark-gray-alternate);
  }

  .territory-heading {
    padding: 1.5em 0 0.5em 0;
    margin: -1em 0 0 0;
  }

  .territory-name {
    display: table-cell;
    padding: 1rem;
    margin-right: 2rem;
    max-width: 30rem;
    vertical-align: middle;
  }

  .territory-visited-status {
    display: table-cell;
    padding-left: 2rem;
    vertical-align: middle;
    width: 12rem;
  }

  .territory-name:before {
    font-size: 80%;
    margin-right: 0.5rem;
  }

  .territory-visited-status.visited {
    color: var(--color-green);
  }

  .territory-visited-status.not-visited {
    color: var(--color-red);
  }

  .territory:has(.not-visited) .territory-name:before {
    content: '🔴';
  }

  .territory:has(.visited) .territory-name:before {
    content: '🟢';
  }

  @media only screen and (max-width: 750px) {
    .territory-name {
      width: 20rem;
    }
  }
</style>
