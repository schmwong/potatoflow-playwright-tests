/**
 * @fileoverview ChooseFile: atomic interaction, put one file into a file box, as a person does with the file chooser.
 * @module interactions/ChooseFile
 * @category Interactions
 *
 * Locator exception: generic, parameterised by a `Target`. The file is made in memory (`support/data/pictures`), so none is
 * kept in the repository.
 *
 * @example await actor.attemptsTo(ChooseFile.in(LogoPickerLocators('letterhead').file, 'the logo file box').from(Pictures.aPng()));
 */
import type { Actor } from '../core/Actor';
import type { Interaction } from '../core/Interaction';
import type { Target } from '../core/Target';
import { BrowseTheWeb } from '../abilities/BrowseTheWeb';
import type { PictureFile } from '../support/data/pictures';

export class ChooseFile implements Interaction {
  private constructor(
    private readonly target: Target,
    private readonly what: string,
    private readonly file: PictureFile,
  ) {}

  static in(target: Target, what: string) {
    return { from: (file: PictureFile): ChooseFile => new ChooseFile(target, what, file) };
  }

  getStepName(): string {
    return `Choose a file in ${this.what}`;
  }

  async performAs(actor: Actor): Promise<void> {
    await this.target(actor.abilityTo(BrowseTheWeb).getPage()).setInputFiles(this.file);
  }
}
