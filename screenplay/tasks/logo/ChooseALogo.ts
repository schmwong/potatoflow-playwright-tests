/**
 * @fileoverview ChooseALogo: put a picture in the logo file box of the shared picker (the Letterhead editor or the masthead form)
 * and wait until the picker has settled: either the picture is ready or the sentence says why it was refused (contract 5.2i).
 * @module tasks/logo/ChooseALogo
 * @category Tasks
 *
 * The picker gives a picture about half a second to be made ready and otherwise says "That picture took too long to prepare."
 * That depends on how busy the computer is, not on the picture, so when (and only when) that sentence comes up the same picture
 * is chosen again, up to three times in all. Every other refusal is left as it is, for the test to look at.
 */
import type { Actor } from '../../core/Actor';
import type { Target } from '../../core/Target';
import type { Task } from '../../core/Task';
import { BrowseTheWeb } from '../../abilities/BrowseTheWeb';
import { ChooseFile } from '../../interactions/ChooseFile';
import { WaitFor } from '../../interactions/WaitFor';
import type { PictureFile } from '../../support/data/pictures';
import { LogoPickerLocators, type LogoPickerPlace } from '../../ui/locators/logo-picker';

const TOOK_TOO_LONG = /took too long to prepare/;
const ATTEMPTS = 3;

export class ChooseALogo implements Task {
  private constructor(
    private readonly place: LogoPickerPlace,
    private readonly file: PictureFile,
  ) {}

  static in(place: LogoPickerPlace) {
    return { from: (file: PictureFile): ChooseALogo => new ChooseALogo(place, file) };
  }

  getStepName(): string {
    return 'Choose a logo picture';
  }

  async performAs(actor: Actor): Promise<void> {
    const picker = LogoPickerLocators(this.place);
    const settled: Target = (page) => picker.logo(page).or(picker.problem(page));
    for (let attempt = 1; attempt <= ATTEMPTS; attempt += 1) {
      await actor.attemptsTo(
        ChooseFile.in(picker.file, 'the logo file box').from(this.file),
        WaitFor.shown(settled, 'the picture to be ready or refused'),
        WaitFor.gone(picker.preparing, 'the picture to be made ready'),
      );
      const sentence = (await picker.problem(actor.abilityTo(BrowseTheWeb).getPage()).textContent({ timeout: 1000 }).catch(() => null)) ?? '';
      if (!TOOK_TOO_LONG.test(sentence)) return;
    }
  }
}
