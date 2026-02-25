import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';

interface Language {
  name: string;
  code: string;
  flagPath: string;
}

@Component({
  selector: 'lib-select-language',
  imports: [CommonModule],
  templateUrl: './select-language.component.html',
  styleUrls: ['./select-language.component.scss'],
  standalone: true,
})
export class SelectLanguageComponent implements OnInit {
  languageMenuVisible = false;
  selectedLanguage!: Language;

  languages: Language[] = [
    {
      name: 'Tiếng Việt',
      code: 'vi',
      flagPath: '../../../../assets/media/flags/vietnam.svg',
    },
    {
      name: 'English',
      code: 'en',
      flagPath: '../../../../assets/media/flags/united-kingdom.svg',
    },
  ];

  ngOnInit() {
    const savedLang = localStorage.getItem('lang');
    this.selectedLanguage =
      this.languages.find((lang) => lang.code === savedLang) ??
      this.languages[0];
  }

  toggleLanguageMenu() {
    this.languageMenuVisible = !this.languageMenuVisible;
  }

  setLanguage(lang: Language) {
    this.selectedLanguage = lang;
    localStorage.setItem('lang', lang.code);
    this.languageMenuVisible = false;
  }
}
