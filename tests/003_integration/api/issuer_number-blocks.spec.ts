/**
 * @fileoverview Integration: invoice number blocks. Each manager's computer has a block size and a count of numbers
 * left; the account admin sets the size (contract section 4). Each test notes the block sizes it will change and puts
 * them back afterwards.
 * @category Integration Tests
 */
import { test } from '../../../screenplay/fixtures/test-fixtures';
import { given, then, when } from '../../../screenplay/bdd/BddHelpers';
import { TheAnswer } from '../../../screenplay/questions/server/TheAnswer';
import { TheNumberBlocks } from '../../../screenplay/questions/server/TheNumberBlocks';
import { NoteTheNumberBlock } from '../../../screenplay/tasks/server/issuer/NoteTheNumberBlock';
import { PutTheNumberBlockBack } from '../../../screenplay/tasks/server/issuer/PutTheNumberBlockBack';
import { ReadTheNumberBlocks } from '../../../screenplay/tasks/server/issuer/ReadTheNumberBlocks';
import { SetTheNumberBlock } from '../../../screenplay/tasks/server/issuer/SetTheNumberBlock';
import { PEOPLE } from '../../../tests/support/people';

const { admin, anna, ben } = PEOPLE;

test.describe('Number blocks', { tag: ['@integration', '@api'] }, () => {
  test.afterEach(async ({ apiActor }) => {
    await apiActor(admin).attemptsTo(PutTheNumberBlockBack.now());
  });

  test('every manager’s computer has a block size and a count of numbers left', async ({ apiActor }) => {
    const theAdmin = apiActor(admin);

    await when(theAdmin).performs(ReadTheNumberBlocks.now());

    await then(theAdmin).shouldSee(TheAnswer.latest().hasStatus(200), TheNumberBlocks.inTheAnswer().listEveryManagersComputer());
  });

  test('the admin sets one computer to a 500-number block, and the others stay as they were', async ({ apiActor }) => {
    const theAdmin = apiActor(admin);

    await given(theAdmin).wasAbleTo(NoteTheNumberBlock.ofComputer(anna.deviceId)).and(NoteTheNumberBlock.ofComputer(ben.deviceId));
    await when(theAdmin).performs(SetTheNumberBlock.ofComputer(anna.deviceId).to(500));

    await then(theAdmin)
      .shouldSee(TheAnswer.latest().isOk(), TheAnswer.latest().field('targetDeviceId').isEqualTo(anna.deviceId), TheAnswer.latest().field('blockSize').isEqualTo(500))
      .and(TheNumberBlocks.onTheServer().showsTheComputerOf(anna).atSize(500), TheNumberBlocks.onTheServer().showsTheComputerOf(ben).atTheSizeNoted());
  });

  test('a block size that is not allowed is refused, and a device that is not paired is NOT_FOUND', async ({ apiActor }) => {
    const theAdmin = apiActor(admin);

    await given(theAdmin).wasAbleTo(NoteTheNumberBlock.ofComputer(anna.deviceId));

    await test.step('a size of 7 is INVALID', async () => {
      await when(theAdmin).performs(SetTheNumberBlock.ofComputer(anna.deviceId).to(7));

      await then(theAdmin).shouldSee(TheAnswer.latest().isRefusal('INVALID'), TheNumberBlocks.onTheServer().showsTheComputerOf(anna).atTheSizeNoted());
    });

    for (const size of [0, -1, 'big', null]) {
      await test.step(`a size of ${JSON.stringify(size)} is refused`, async () => {
        await when(theAdmin).performs(SetTheNumberBlock.ofComputer(anna.deviceId).to(size));

        await then(theAdmin).shouldSee(TheAnswer.latest().isRefused(), TheNumberBlocks.onTheServer().showsTheComputerOf(anna).atTheSizeNoted());
      });
    }

    await test.step('a device that is not paired is NOT_FOUND', async () => {
      await when(theAdmin).performs(SetTheNumberBlock.ofComputer('e2e-no-such-device').to(500));

      await then(theAdmin).shouldSee(TheAnswer.latest().isRefusal('NOT_FOUND'), TheNumberBlocks.onTheServer().showsTheComputerOf(anna).atTheSizeNoted());
    });
  });
});
