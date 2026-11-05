import test from 'node:test';
import assert from 'node:assert/strict';
import { getSubmissionErrorMessage } from './ngoVerificationUtils.mjs';

test('returns the backend detail message when present', () => {
  const error = {
    response: {
      data: {
        detail: 'Submission failed. Please check your inputs.'
      }
    }
  };

  assert.equal(getSubmissionErrorMessage(error), 'Submission failed. Please check your inputs.');
});

test('extracts the first field error from nested validation payloads', () => {
  const error = {
    response: {
      data: {
        pan_number: ['PAN number must be a valid 10-character code.']
      }
    }
  };

  assert.equal(getSubmissionErrorMessage(error), 'PAN number must be a valid 10-character code.');
});

test('falls back to a generic message when no detail is available', () => {
  const error = {
    response: {
      data: {}
    }
  };

  assert.equal(getSubmissionErrorMessage(error), 'Submission failed. Please check your inputs.');
});
