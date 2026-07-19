<script setup>
/**
 * @fileoverview Vue component that renders a fixed alphabet navigation menu.
 */
  import { ref, watch } from 'vue';

  const ALPHABET = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'];

  const currentInViewLetter = defineModel('currentInViewLetter', {
    default: '',
    type: String,
  });
  const emit = defineEmits(['update:currentInViewLetter']);

  /**
   * Scrolls the page to the heading corresponding to the selected letter.
   *
   * @param {string} letter - The letter to scroll to.
   */
  const scrollToCountryLetter = (letter) => {
    const headingForLetter = document.getElementById(letter);
    headingForLetter?.scrollIntoView({ behavior: 'smooth' });
  };
</script>

<template>
  <nav class="country-alphabet-menu">
    <ul>
      <li
        v-for="letter in ALPHABET"
        :key="letter"
      >
        <a
          :href="'#' + letter"
          :class="{active: currentInViewLetter === letter}"
          @click.prevent="scrollToCountryLetter(letter)"
        >{{ letter }}</a>
      </li>
    </ul>
  </nav>
</template>

<style scoped>
  .country-alphabet-menu {
    color: var(--color-white);
    position: fixed;
    right: 4em;
    transform: translateY(-50%);
    top: 50%;
    width: 2em;
    z-index: 1000;
  }

  @media only screen and ( (max-width: 1000px) or (max-height: 900px) ) {
    .country-alphabet-menu {
      display: none;
    }
  }

  a {
    color: var(--color-white);
    text-decoration: none;

    &.active {
      color: var(--color-green);
      font-size: 3em;
    }
  }

  ul {
    margin: 0;
    padding: 0;
  }

  li {
    display: block;
    list-style: none;
    padding: 0.2em 0;
    text-align: center;

    &:has(.active) {
      padding: 1em 0;
    }
  }

  .active {
    font-size: 5em;
  }
</style>
