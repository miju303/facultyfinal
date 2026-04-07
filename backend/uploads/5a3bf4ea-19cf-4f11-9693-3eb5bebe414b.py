import numpy as np
import pandas as pd

data = pd.DataFrame(pd.read_csv(r'C:\Users\mijua\OneDrive\Documents\ML_LAB\dataset.csv'))
print(data)

concepts = np.array(data.iloc[:, 0:-1])
print(concepts)

target = np.array(data.iloc[:, -1])
print(target)


def learn(concepts, target):
    '''
    learn() function implements the learning method of the
    Candidate Elimination algorithm.

    Arguments:
    concepts - input features
    target   - output values
    '''

    # Initialize specific hypothesis
    specific_h = concepts[0].copy()
    print("\nInitialization of specific_h and general_h")
    print(specific_h)

    # Initialize general hypothesis
    general_h = [["?" for _ in range(len(specific_h))]
                 for _ in range(len(specific_h))]
    print(general_h)

    # Learning iterations
    for i, h in enumerate(concepts):

        if target[i] == "Yes":
            for x in range(len(specific_h)):
                if h[x] != specific_h[x]:
                    specific_h[x] = '?'
                    general_h[x][x] = '?'

        elif target[i] == "No":
            for x in range(len(specific_h)):
                if h[x] != specific_h[x]:
                    general_h[x][x] = specific_h[x]
                else:
                    general_h[x][x] = '?'

        print("\nSteps of Candidate Elimination Algorithm", i + 1)
        print(specific_h)
        print(general_h)

    # Remove overly general hypotheses
    indices = [i for i, val in enumerate(general_h)
               if val == ['?', '?', '?', '?', '?', '?']]

    for i in indices:
        general_h.remove(['?', '?', '?', '?', '?', '?'])

    return specific_h, general_h


s_final, g_final = learn(concepts, target)

print("\nFinal Specific_h:")
print(s_final)

print("\nFinal General_h:")
print(g_final)
